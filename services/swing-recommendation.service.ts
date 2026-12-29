import { db } from "@/lib/db";
import type { SwingEventType, MeasurementUnit } from "@prisma/client";

export interface SwingAnswers {
  location?: string;
  swingType?: string;
  hasInstallStructure?: string;
  budget?: string; // e.g. "ANY" or "0-5000" or "5000-10000" or "10000+"
  seating?: string;
  weightCapacity?: string; // e.g. "UP_TO_80", "80_120", "120_160", "160_200", "ABOVE_200", "NOT_SURE"
  style?: string;
  priorities?: string[];
  spaceSize?: string;
  widthCm?: number;
  depthCm?: number;
  heightCm?: number;
  notes?: string;
  allowRelaxBudget?: boolean;
  allowRelaxStyle?: boolean;
}

export interface BudgetBucket {
  value: string;
  label: string;
  min: number | null;
  max: number | null;
  count: number;
}

export interface RecommendedSwing {
  id: string;
  name: string;
  slug: string;
  sku: string;
  imageUrl: string | null;
  currentPrice: number;
  originalPrice: number;
  discountPct: number;
  inStock: boolean;
  inventoryType: string;
  seats: number | null;
  maxWeightKg: number | null;
  capacityVerification: string;
  dimensionsText: string | null;
  standType: string;
  material: string;
  installationText: string;
  matchScore: number;
  isBestMatch: boolean;
  explanation: string;
  designStyles: string[];
  cushionIncluded: boolean;
  backSupport: boolean;
  armrest: boolean;
}

function toCm(val: unknown, unit: MeasurementUnit): number | null {
  if (val == null) return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (unit === "MM") return n / 10;
  if (unit === "INCHES") return n * 2.54;
  return n;
}

function parseBudgetRange(budget?: string): { min: number | null; max: number | null } {
  if (!budget || budget === "ANY") return { min: null, max: null };
  if (budget.endsWith("+")) {
    const min = Number(budget.slice(0, -1));
    return { min: Number.isFinite(min) ? min : null, max: null };
  }
  const parts = budget.split("-");
  if (parts.length === 2) {
    const min = parts[0] ? Number(parts[0]) : null;
    const max = parts[1] ? Number(parts[1]) : null;
    return {
      min: min !== null && Number.isFinite(min) ? min : null,
      max: max !== null && Number.isFinite(max) ? max : null,
    };
  }
  return { min: null, max: null };
}

function parseRequiredWeightKg(weightCode?: string): number | null {
  switch (weightCode) {
    case "UP_TO_80":
      return 80;
    case "80_120":
      return 120;
    case "120_160":
      return 160;
    case "160_200":
      return 200;
    case "ABOVE_200":
      return 220;
    default:
      return null;
  }
}

function parseRequiredSeats(seating?: string): number | null {
  switch (seating) {
    case "ONE":
      return 1;
    case "TWO":
      return 2;
    case "THREE":
      return 3;
    case "MORE_THAN_THREE":
      return 4;
    default:
      return null;
  }
}

export class SwingRecommendationService {
  static async getConfiguration() {
    let config = await db.swingRecommendationConfiguration.findUnique({
      where: { id: "default" },
    });
    if (!config) {
      config = await db.swingRecommendationConfiguration.create({
        data: { id: "default" },
      });
    }
    return config;
  }

  static async getEligibleSwingProducts(includeOutOfStock: boolean, includeMadeToOrder: boolean) {
    const products = await db.product.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        swingAttributes: {
          isEligible: true,
          excludeFromRec: false,
        },
        ...(includeOutOfStock ? {} : { status: { not: "OUT_OF_STOCK" } }),
        ...(includeMadeToOrder
          ? {}
          : { inventoryType: { not: "MADE_TO_ORDER" } }),
      },
      include: {
        images: { where: { isMain: true }, take: 1 },
        category: { select: { name: true, slug: true } },
        inventory: { select: { quantity: true, allowBackorder: true } },
        swingAttributes: true,
      },
    });

    return products.filter((p) => {
      if (includeOutOfStock) return true;
      if (p.inventoryType === "MADE_TO_ORDER" && includeMadeToOrder) return true;
      if (p.inventory && p.inventory.quantity <= 0 && !p.inventory.allowBackorder) {
        return false;
      }
      return true;
    });
  }

  static async generateDynamicBudgetBuckets(): Promise<BudgetBucket[]> {
    const config = await this.getConfiguration();
    const products = await this.getEligibleSwingProducts(
      config.includeOutOfStock,
      config.includeMadeToOrder
    );

    const prices = products
      .map((p) => (p.salePrice ? Number(p.salePrice) : Number(p.regularPrice)))
      .filter((p) => Number.isFinite(p) && p > 0)
      .sort((a, b) => a - b);

    const candidateRanges: { value: string; label: string; min: number | null; max: number | null }[] =
      Array.isArray(config.budgetBuckets) && config.budgetBuckets.length > 0
        ? (config.budgetBuckets as { value: string; label: string; min: number | null; max: number | null }[])
        : [
            { value: "0-2500", label: "Under ₹2,500", min: 0, max: 2500 },
            { value: "2500-3500", label: "₹2,500 – ₹3,500", min: 2500, max: 3500 },
            { value: "3500-5000", label: "₹3,500 – ₹5,000", min: 3500, max: 5000 },
            { value: "5000-10000", label: "₹5,000 – ₹10,000", min: 5000, max: 10000 },
            { value: "10000-20000", label: "₹10,000 – ₹20,000", min: 10000, max: 20000 },
            { value: "20000+", label: "Above ₹20,000", min: 20000, max: null },
          ];

    const buckets: BudgetBucket[] = candidateRanges
      .map((r) => {
        const count = prices.filter((price) => {
          const aboveMin = r.min === null || price >= r.min;
          const belowMax = r.max === null || price <= r.max;
          return aboveMin && belowMax;
        }).length;
        return { ...r, count };
      })
      .filter((b) => b.count > 0);

    buckets.push({
      value: "ANY",
      label: "Any Budget",
      min: null,
      max: null,
      count: prices.length,
    });

    return buckets;
  }

  static async getQuestionnaire() {
    const [config, questions, budgetBuckets] = await Promise.all([
      this.getConfiguration(),
      db.swingRecommendationQuestion.findMany({
        where: { isActive: true },
        include: {
          options: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { sortOrder: "asc" },
      }),
      this.generateDynamicBudgetBuckets(),
    ]);

    return {
      isEnabled: config.isEnabled,
      questions: questions.map((q) => ({
        id: q.id,
        key: q.key,
        title: q.title,
        subtitle: q.subtitle,
        type: q.type,
        isRequired: q.isRequired,
        sortOrder: q.sortOrder,
        conditionJson: q.conditionJson,
        options:
          q.type === "BUDGET"
            ? budgetBuckets.map((b, idx) => ({
                id: `budget-${idx}`,
                value: b.value,
                label: b.label,
                description:
                  b.value === "ANY"
                    ? `Show all ${b.count} available swings`
                    : `${b.count} matching option${b.count === 1 ? "" : "s"}`,
              }))
            : q.options.map((o) => ({
                id: o.id,
                value: o.value,
                label: o.label,
                description: o.description,
              })),
      })),
    };
  }

  static validateAnswers(raw: unknown): { valid: boolean; answers: SwingAnswers; error?: string } {
    if (!raw || typeof raw !== "object") {
      return { valid: false, answers: {}, error: "Invalid answers payload" };
    }
    const obj = raw as Record<string, unknown>;
    const answers: SwingAnswers = {
      location: typeof obj.location === "string" ? obj.location : undefined,
      swingType: typeof obj.swingType === "string" ? obj.swingType : undefined,
      hasInstallStructure:
        typeof obj.hasInstallStructure === "string" ? obj.hasInstallStructure : undefined,
      budget: typeof obj.budget === "string" ? obj.budget : "ANY",
      seating: typeof obj.seating === "string" ? obj.seating : undefined,
      weightCapacity: typeof obj.weightCapacity === "string" ? obj.weightCapacity : undefined,
      style: typeof obj.style === "string" ? obj.style : undefined,
      priorities: Array.isArray(obj.priorities)
        ? obj.priorities.filter((x): x is string => typeof x === "string")
        : [],
      spaceSize: typeof obj.spaceSize === "string" ? obj.spaceSize : undefined,
      widthCm: obj.widthCm != null && obj.widthCm !== "" ? Number(obj.widthCm) : undefined,
      depthCm: obj.depthCm != null && obj.depthCm !== "" ? Number(obj.depthCm) : undefined,
      heightCm: obj.heightCm != null && obj.heightCm !== "" ? Number(obj.heightCm) : undefined,
      notes: typeof obj.notes === "string" ? obj.notes.slice(0, 500) : undefined,
      allowRelaxBudget: Boolean(obj.allowRelaxBudget),
      allowRelaxStyle: Boolean(obj.allowRelaxStyle),
    };

    return { valid: true, answers };
  }

  static async generateRecommendations(answers: SwingAnswers) {
    const config = await this.getConfiguration();
    if (!config.isEnabled) {
      return {
        disabled: true,
        recommendations: [] as RecommendedSwing[],
        restrictingReasons: ["Smart Swing Finder is currently disabled."],
        showMatchPercentage: config.showMatchPercentage,
        showExplanation: config.showExplanation,
      };
    }

    const candidates = await this.getEligibleSwingProducts(
      config.includeOutOfStock,
      config.includeMadeToOrder
    );

    const { max: maxBudget } = parseBudgetRange(answers.budget);
    const requiredWeightKg = parseRequiredWeightKg(answers.weightCapacity);
    const requiredSeats = parseRequiredSeats(answers.seating);

    const restrictionCounts = {
      budget: 0,
      weight: 0,
      stand: 0,
      space: 0,
    };

    // ── HARD FILTERS ──
    const filtered = candidates.filter((p) => {
      const attr = p.swingAttributes;
      if (!attr) return false;

      const effectivePrice = p.salePrice ? Number(p.salePrice) : Number(p.regularPrice);

      // 1. Budget hard filter (unless customer explicitly allows relaxing budget)
      if (!answers.allowRelaxBudget && maxBudget !== null && effectivePrice > maxBudget) {
        restrictionCounts.budget++;
        return false;
      }

      // 2. Weight capacity hard filter — NEVER relaxed silently
      if (requiredWeightKg !== null) {
        const verified = attr.capacityVerification !== "NOT_VERIFIED";
        if (!verified || !attr.maxWeightKg || attr.maxWeightKg < requiredWeightKg) {
          restrictionCounts.weight++;
          return false;
        }
      }

      // 3. Mandatory stand / no-stand preference
      if (answers.swingType === "WITH_STAND") {
        if (!attr.standIncluded && !attr.requiresMetalStand) {
          restrictionCounts.stand++;
          return false;
        }
      } else if (answers.swingType === "WITHOUT_STAND") {
        if (attr.standIncluded || attr.requiresMetalStand) {
          restrictionCounts.stand++;
          return false;
        }
      }

      // 4. Verified dimension constraints (only when customer entered dimensions AND product has dimensions)
      const pWidth = toCm(attr.standWidth ?? attr.overallWidth, attr.dimensionUnit);
      const pDepth = toCm(attr.standDepth ?? attr.overallDepth, attr.dimensionUnit);
      const pHeight = toCm(attr.overallHeight, attr.dimensionUnit);

      if (answers.widthCm && pWidth && pWidth > answers.widthCm) {
        restrictionCounts.space++;
        return false;
      }
      if (answers.depthCm && pDepth && pDepth > answers.depthCm) {
        restrictionCounts.space++;
        return false;
      }
      if (answers.heightCm && pHeight && pHeight > answers.heightCm) {
        restrictionCounts.space++;
        return false;
      }

      return true;
    });

    // ── SOFT SCORING ──
    const totalWeight =
      config.weightBudget +
        config.weightStyle +
        config.weightLocation +
        config.weightSeating +
        config.weightSpace +
        config.weightComfort +
        config.weightOther || 100;

    const scored = filtered.map((p) => {
      const attr = p.swingAttributes!;
      const effectivePrice = p.salePrice ? Number(p.salePrice) : Number(p.regularPrice);
      const originalPrice = Number(p.regularPrice);
      const discountPct =
        originalPrice > effectivePrice
          ? Math.round(((originalPrice - effectivePrice) / originalPrice) * 100)
          : 0;

      const reasons: string[] = [];
      let rawScore = 0;

      // Budget match
      const { min: minBudget } = parseBudgetRange(answers.budget);
      if (answers.budget === "ANY" || maxBudget === null) {
        rawScore += config.weightBudget * 0.9;
      } else if (
        (minBudget === null || effectivePrice >= minBudget) &&
        effectivePrice <= maxBudget
      ) {
        rawScore += config.weightBudget;
        reasons.push(`fits your selected budget (₹${effectivePrice.toLocaleString("en-IN")})`);
      } else {
        rawScore += config.weightBudget * 0.3;
      }

      // Style preference
      const styles = Array.isArray(attr.designStyles)
        ? (attr.designStyles as string[])
        : [];
      if (!answers.style || answers.style === "NO_PREFERENCE") {
        rawScore += config.weightStyle * 0.85;
      } else if (styles.includes(answers.style)) {
        rawScore += config.weightStyle;
        reasons.push(`matches your ${answers.style.toLowerCase()} style preference`);
      } else if (answers.allowRelaxStyle) {
        rawScore += config.weightStyle * 0.4;
      }

      // Location match
      const locMap: Record<string, boolean> = {
        LIVING_ROOM: attr.indoorSuitable,
        INDOOR_HALL: attr.indoorSuitable,
        BALCONY: attr.balconySuitable,
        TERRACE: attr.terraceSuitable,
        GARDEN_OUTDOOR: attr.gardenSuitable && attr.outdoorSuitable,
        OTHER: attr.indoorSuitable || attr.balconySuitable,
      };
      if (!answers.location) {
        rawScore += config.weightLocation * 0.8;
      } else if (locMap[answers.location]) {
        rawScore += config.weightLocation;
        reasons.push(`is suitable for ${answers.location.toLowerCase().replaceAll("_", " ")}`);
      }

      // Seating preference
      if (!requiredSeats) {
        rawScore += config.weightSeating * 0.8;
      } else if (attr.seats && attr.seats >= requiredSeats) {
        rawScore += config.weightSeating;
        reasons.push(`comfortably seats ${attr.seats} ${attr.seats === 1 ? "person" : "people"}`);
      } else if (attr.seats) {
        rawScore += config.weightSeating * 0.35;
      }

      // Space suitability
      if (!answers.spaceSize || answers.spaceSize === "NOT_SURE") {
        rawScore += config.weightSpace * 0.8;
      } else if (
        (answers.spaceSize === "COMPACT" && (!attr.seats || attr.seats <= 1)) ||
        (answers.spaceSize === "MEDIUM" && (!attr.seats || attr.seats <= 2)) ||
        answers.spaceSize === "LARGE"
      ) {
        rawScore += config.weightSpace;
      } else {
        rawScore += config.weightSpace * 0.4;
      }

      // Comfort preference
      const priorities = answers.priorities ?? [];
      if (priorities.includes("COMFORT")) {
        if (attr.cushionIncluded || attr.ergonomicDesign || attr.backSupport) {
          rawScore += config.weightComfort;
          reasons.push("offers supportive ergonomic seating");
        }
      } else {
        rawScore += config.weightComfort * 0.8;
      }

      // Other preferences / subtype match
      let otherRatio = 0.7;
      if (
        answers.swingType &&
        answers.swingType !== "NOT_SURE" &&
        attr.swingSubtype === answers.swingType
      ) {
        otherRatio = 1;
        reasons.push(`matches your ${answers.swingType.toLowerCase().replaceAll("_", " ")} preference`);
      }
      if (priorities.includes("BUDGET_FRIENDLY") && effectivePrice <= 3500) {
        otherRatio = 1;
      }
      rawScore += config.weightOther * otherRatio;

      if (requiredWeightKg && attr.maxWeightKg) {
        reasons.push(`has verified capacity up to ${attr.maxWeightKg} kg`);
      }

      const matchScore = Math.min(99, Math.max(55, Math.round((rawScore / totalWeight) * 100)));

      const dims = [
        attr.overallWidth ? `W ${Number(attr.overallWidth)}` : null,
        attr.overallDepth ? `D ${Number(attr.overallDepth)}` : null,
        attr.overallHeight ? `H ${Number(attr.overallHeight)}` : null,
      ].filter(Boolean);

      const standType = attr.standIncluded
        ? "With Stand"
        : attr.requiresMetalStand
          ? "Metal Stand Compatible"
          : "Hanging (Without Stand)";

      const installationText = attr.requiresCeilingInstall
        ? "Ceiling Hook / Beam Mount"
        : attr.standIncluded
          ? "Freestanding (Ready to Place)"
          : "Standard Hanging Setup";

      const explanation =
        reasons.length > 0
          ? `Recommended because it ${reasons.slice(0, 3).join(", ")}.`
          : "Recommended based on your overall seating, placement, and style preferences.";

      return {
        product: p,
        attr,
        matchScore,
        item: {
          id: p.id,
          name: p.name,
          slug: p.slug,
          sku: p.sku,
          imageUrl: p.images[0]?.url ?? null,
          currentPrice: effectivePrice,
          originalPrice,
          discountPct,
          inStock: p.status !== "OUT_OF_STOCK",
          inventoryType: p.inventoryType,
          seats: attr.seats,
          maxWeightKg:
            attr.capacityVerification !== "NOT_VERIFIED" ? attr.maxWeightKg : null,
          capacityVerification: attr.capacityVerification,
          dimensionsText:
            dims.length > 0 ? `${dims.join(" × ")} ${attr.dimensionUnit}` : null,
          standType,
          material: p.material || "Natural Cane & Bamboo",
          installationText,
          matchScore,
          isBestMatch: false,
          explanation,
          designStyles: styles,
          cushionIncluded: attr.cushionIncluded,
          backSupport: attr.backSupport,
          armrest: attr.armrest,
        } satisfies RecommendedSwing,
      };
    });

    scored.sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      if (a.attr.isFeaturedRec !== b.attr.isFeaturedRec) {
        return a.attr.isFeaturedRec ? -1 : 1;
      }
      return b.attr.priority - a.attr.priority;
    });

    const limit = Math.min(config.maxResults, Math.max(config.minResults, config.defaultResults));
    const top = scored.slice(0, limit).map((s, idx) => ({
      ...s.item,
      isBestMatch: idx === 0,
    }));

    const restrictingReasons: string[] = [];
    if (top.length === 0) {
      if (restrictionCounts.weight > 0) {
        restrictingReasons.push(
          "No swings currently have verified weight capacity matching your selected weight requirement."
        );
      }
      if (restrictionCounts.budget > 0) {
        restrictingReasons.push("Your selected budget range excluded higher-priced swings.");
      }
      if (restrictionCounts.stand > 0) {
        restrictingReasons.push("Your stand / hanging preference filtered out other swing types.");
      }
      if (restrictionCounts.space > 0) {
        restrictingReasons.push("Your entered space dimensions were smaller than available swings.");
      }
      if (restrictingReasons.length === 0) {
        restrictingReasons.push("No active swings currently match all selected criteria.");
      }
    }

    return {
      disabled: false,
      recommendations: top,
      restrictingReasons,
      canRelaxBudget: restrictionCounts.budget > 0 && !answers.allowRelaxBudget,
      canRelaxStyle: Boolean(answers.style && answers.style !== "NO_PREFERENCE" && !answers.allowRelaxStyle),
      showMatchPercentage: config.showMatchPercentage,
      showExplanation: config.showExplanation,
    };
  }

  static async trackEvent(params: {
    sessionToken: string;
    userId?: string;
    eventType: SwingEventType;
    productId?: string;
    answers?: SwingAnswers;
    recommendedProductIds?: string[];
    scores?: Record<string, number>;
    metadata?: Record<string, unknown>;
  }) {
    let session = await db.swingRecommendationSession.findUnique({
      where: { sessionToken: params.sessionToken },
    });

    if (!session) {
      session = await db.swingRecommendationSession.create({
        data: {
          sessionToken: params.sessionToken,
          userId: params.userId ?? null,
          answersJson: (params.answers ?? {}) as never,
          recommendedProductIds: (params.recommendedProductIds ?? []) as never,
          scoresJson: (params.scores ?? {}) as never,
          status: params.eventType === "COMPLETED" ? "COMPLETED" : "STARTED",
          completedAt: params.eventType === "COMPLETED" ? new Date() : null,
        },
      });
    } else if (params.answers || params.recommendedProductIds) {
      await db.swingRecommendationSession.update({
        where: { id: session.id },
        data: {
          ...(params.answers ? { answersJson: params.answers as never } : {}),
          ...(params.recommendedProductIds
            ? { recommendedProductIds: params.recommendedProductIds as never }
            : {}),
          ...(params.scores ? { scoresJson: params.scores as never } : {}),
          ...(params.eventType === "COMPLETED"
            ? { status: "COMPLETED", completedAt: new Date() }
            : {}),
        },
      });
    }

    await db.swingRecommendationEvent.create({
      data: {
        sessionId: session.id,
        eventType: params.eventType,
        productId: params.productId ?? null,
        metadata: (params.metadata ?? undefined) as never,
      },
    });
  }
}
