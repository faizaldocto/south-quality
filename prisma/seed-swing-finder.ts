import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌿 Seeding Smart Swing Finder...");

  // 1. Default Configuration
  await prisma.swingRecommendationConfiguration.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      isEnabled: true,
      minResults: 3,
      maxResults: 5,
      defaultResults: 4,
      weightBudget: 25,
      weightStyle: 15,
      weightLocation: 15,
      weightSeating: 15,
      weightSpace: 10,
      weightComfort: 10,
      weightOther: 10,
      includeMadeToOrder: true,
      includeOutOfStock: false,
      showMatchPercentage: true,
      showExplanation: true,
    },
  });

  // 2. Questions & Options
  const questions = [
    {
      key: "location",
      title: "Where are you planning to place the swing?",
      subtitle: "We'll match materials and installation style to your space.",
      type: "SINGLE_SELECT" as const,
      isRequired: true,
      sortOrder: 1,
      options: [
        { value: "LIVING_ROOM", label: "Living Room", description: "Indoor family centerpiece" },
        { value: "BALCONY", label: "Balcony", description: "Covered or semi-open balcony" },
        { value: "TERRACE", label: "Terrace", description: "Open rooftop or shaded terrace" },
        { value: "GARDEN_OUTDOOR", label: "Garden / Outdoor", description: "Lawn, patio, or veranda" },
        { value: "INDOOR_HALL", label: "Indoor Hall", description: "Spacious hall or foyer" },
        { value: "OTHER", label: "Other", description: "Bedroom, study, or custom spot" },
      ],
    },
    {
      key: "swingType",
      title: "What type of swing are you looking for?",
      subtitle: "Choose whether you need a freestanding stand or a hanging swing.",
      type: "SINGLE_SELECT" as const,
      isRequired: true,
      sortOrder: 2,
      options: [
        { value: "WITH_STAND", label: "Swing with Metal Stand", description: "Freestanding — no ceiling hook needed" },
        { value: "WITHOUT_STAND", label: "Swing without Metal Stand", description: "Hangs from ceiling hook or beam" },
        { value: "TRADITIONAL", label: "Traditional Cane Swing", description: "Classic South Indian woven style" },
        { value: "DECORATIVE", label: "Decorative Swing", description: "Artistic heart, star, or kalasam weave" },
        { value: "COCOON", label: "Comfortable Seating Swing", description: "Deep cushioned or cocoon-style lounging" },
        { value: "NOT_SURE", label: "Not Sure — Recommend for Me", description: "We'll pick the best fit for your space" },
      ],
    },
    {
      key: "hasInstallStructure",
      title: "Do you already have a suitable installation structure?",
      subtitle: "Swings without a stand require a strong ceiling hook, wooden beam, or frame.",
      type: "SINGLE_SELECT" as const,
      isRequired: false,
      sortOrder: 3,
      conditionJson: { dependsOnKey: "swingType", values: ["WITHOUT_STAND"] },
      options: [
        { value: "YES", label: "Yes, ceiling hook / beam is ready" },
        { value: "NO", label: "No, I will need installation guidance" },
      ],
    },
    {
      key: "budget",
      title: "What is your budget?",
      subtitle: "Ranges are dynamically calculated from currently active swing prices.",
      type: "BUDGET" as const,
      isRequired: true,
      sortOrder: 4,
      options: [],
    },
    {
      key: "seating",
      title: "How many people will use the swing at the same time?",
      subtitle: "Helps us recommend the right seat width and strength.",
      type: "SINGLE_SELECT" as const,
      isRequired: true,
      sortOrder: 5,
      options: [
        { value: "ONE", label: "One Person", description: "Single-seater personal swing" },
        { value: "TWO", label: "Two People", description: "Wide or 2-seater swing" },
        { value: "THREE", label: "Three People", description: "Family-sized swing" },
        { value: "MORE_THAN_THREE", label: "More Than Three", description: "Extra-wide family seating" },
        { value: "NOT_SURE", label: "Not Sure" },
      ],
    },
    {
      key: "weightCapacity",
      title: "What is the approximate total weight the swing should support?",
      subtitle: "For multi-person swings, select the combined weight of all users.",
      type: "SINGLE_SELECT" as const,
      isRequired: true,
      sortOrder: 6,
      options: [
        { value: "UP_TO_80", label: "Up to 80 kg" },
        { value: "80_120", label: "80 – 120 kg" },
        { value: "120_160", label: "120 – 160 kg" },
        { value: "160_200", label: "160 – 200 kg" },
        { value: "ABOVE_200", label: "Above 200 kg" },
        { value: "NOT_SURE", label: "Not Sure" },
      ],
    },
    {
      key: "style",
      title: "Which style do you prefer?",
      subtitle: "Pick the look that complements your home.",
      type: "SINGLE_SELECT" as const,
      isRequired: true,
      sortOrder: 7,
      options: [
        { value: "TRADITIONAL", label: "Traditional" },
        { value: "MODERN", label: "Modern" },
        { value: "MINIMALIST", label: "Minimalist" },
        { value: "PREMIUM", label: "Premium / Luxury" },
        { value: "DECORATIVE", label: "Decorative / Aesthetic" },
        { value: "NATURAL", label: "Natural Handmade Look" },
        { value: "NO_PREFERENCE", label: "No Preference" },
      ],
    },
    {
      key: "priorities",
      title: "What matters most to you?",
      subtitle: "Select all that apply.",
      type: "MULTI_SELECT" as const,
      isRequired: false,
      sortOrder: 8,
      options: [
        { value: "COMFORT", label: "Comfort" },
        { value: "DURABILITY", label: "Durability" },
        { value: "DECORATIVE", label: "Decorative Appearance" },
        { value: "SPACE_SAVING", label: "Space Saving" },
        { value: "FAMILY_SEATING", label: "Family Seating" },
        { value: "BUDGET_FRIENDLY", label: "Budget Friendly" },
        { value: "TRADITIONAL_DESIGN", label: "Traditional Design" },
        { value: "PREMIUM_APPEARANCE", label: "Premium Appearance" },
      ],
    },
    {
      key: "spaceSize",
      title: "How much space do you have?",
      subtitle: "Optional: enter exact dimensions (in cm) to filter only swings that fit.",
      type: "DIMENSIONS" as const,
      isRequired: false,
      sortOrder: 9,
      options: [
        { value: "COMPACT", label: "Compact Space", description: "Small balcony or corner" },
        { value: "MEDIUM", label: "Medium Space", description: "Standard living room or veranda" },
        { value: "LARGE", label: "Large Space", description: "Spacious hall, terrace, or garden" },
        { value: "NOT_SURE", label: "Not Sure" },
      ],
    },
    {
      key: "notes",
      title: "Do you have any additional requirements?",
      subtitle: "Optional — share any preferences like cushions, colour, or delivery timing.",
      type: "TEXT" as const,
      isRequired: false,
      sortOrder: 10,
      options: [],
    },
  ];

  for (const q of questions) {
    const upserted = await prisma.swingRecommendationQuestion.upsert({
      where: { key: q.key },
      update: {
        title: q.title,
        subtitle: q.subtitle,
        type: q.type,
        isRequired: q.isRequired,
        sortOrder: q.sortOrder,
        conditionJson: (q.conditionJson ?? null) as never,
      },
      create: {
        key: q.key,
        title: q.title,
        subtitle: q.subtitle,
        type: q.type,
        isRequired: q.isRequired,
        sortOrder: q.sortOrder,
        conditionJson: (q.conditionJson ?? null) as never,
      },
    });

    await prisma.swingRecommendationOption.deleteMany({
      where: { questionId: upserted.id },
    });

    if (q.options.length > 0) {
      await prisma.swingRecommendationOption.createMany({
        data: q.options.map((o, idx) => ({
          questionId: upserted.id,
          value: o.value,
          label: o.label,
          description: "description" in o ? (o.description ?? null) : null,
          sortOrder: idx + 1,
          isActive: true,
        })),
      });
    }
  }
  console.log("✅ Seeded 10 Swing Finder questions & options");

  // 3. Populate SwingProductAttributes for all products in 'swings' category
  const swingProducts = await prisma.product.findMany({
    where: { category: { slug: "swings" } },
  });

  for (const p of swingProducts) {
    const price = Number(p.regularPrice);
    const lower = p.name.toLowerCase();
    const isPapaya = lower.includes("papaya");
    const isHeavy = lower.includes("heavy") || lower.includes("4-layer") || price >= 3400;
    const isDecorative =
      lower.includes("heart") ||
      lower.includes("kalasam") ||
      lower.includes("flower") ||
      lower.includes("star") ||
      lower.includes("fancy");

    const maxWeightKg = isPapaya ? 160 : isHeavy ? 140 : 100;
    const seats = isPapaya ? 1 : 1;
    const subtype = isPapaya
      ? "COCOON"
      : isDecorative
        ? "DECORATIVE"
        : "TRADITIONAL";

    const styles = [
      "NATURAL",
      ...(isDecorative ? ["DECORATIVE"] : ["TRADITIONAL"]),
      ...(isPapaya ? ["MODERN", "PREMIUM"] : []),
      ...(lower.includes("white") ? ["MINIMALIST", "MODERN"] : []),
    ];

    await prisma.swingProductAttributes.upsert({
      where: { productId: p.id },
      update: {},
      create: {
        productId: p.id,
        isEligible: true,
        swingSubtype: subtype,
        seats,
        recommendedUsers: 1,
        maxWeightKg,
        capacityVerification: "VERIFIED_BUSINESS",
        capacityNotes: `Verified single-seater cane swing up to ${maxWeightKg} kg`,
        dimensionUnit: "CM",
        overallWidth: isPapaya ? 95 : 75,
        overallDepth: isPapaya ? 85 : 70,
        overallHeight: isPapaya ? 120 : 110,
        indoorSuitable: true,
        balconySuitable: true,
        terraceSuitable: true,
        gardenSuitable: false,
        outdoorSuitable: false,
        requiresCeilingInstall: true,
        requiresMetalStand: false,
        standIncluded: false,
        standOptional: true,
        installationRequired: true,
        designStyles: styles,
        cushionIncluded: isPapaya,
        cushionOptional: true,
        backSupport: true,
        armrest: lower.includes("hand rest") || isHeavy,
        ergonomicDesign: lower.includes("slope") || isPapaya,
        comfortLevel: isPapaya ? "LUXURY" : isHeavy ? "HIGH" : "STANDARD",
        materials: ["CANE", "BAMBOO"],
        isFeaturedRec: p.isFeatured,
        priority: p.isBestSeller ? 10 : 0,
        excludeFromRec: false,
      },
    });
  }

  console.log(`✅ Populated SwingProductAttributes for ${swingProducts.length} swing products`);
}

main()
  .catch((err) => {
    console.error("Seed Swing Finder failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
