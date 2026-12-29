import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER"];

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  const minResults = Math.max(1, Math.min(10, Number(body.minResults ?? 3)));
  const maxResults = Math.max(minResults, Math.min(10, Number(body.maxResults ?? 5)));
  const defaultResults = Math.max(
    minResults,
    Math.min(maxResults, Number(body.defaultResults ?? 4))
  );

  const weights = {
    weightBudget: Math.max(0, Number(body.weightBudget ?? 25)),
    weightStyle: Math.max(0, Number(body.weightStyle ?? 15)),
    weightLocation: Math.max(0, Number(body.weightLocation ?? 15)),
    weightSeating: Math.max(0, Number(body.weightSeating ?? 15)),
    weightSpace: Math.max(0, Number(body.weightSpace ?? 10)),
    weightComfort: Math.max(0, Number(body.weightComfort ?? 10)),
    weightOther: Math.max(0, Number(body.weightOther ?? 10)),
  };

  const sumWeights = Object.values(weights).reduce((a, b) => a + b, 0);
  if (sumWeights <= 0) {
    return NextResponse.json(
      { error: "Total scoring weights must be greater than 0" },
      { status: 400 }
    );
  }

  const updated = await db.swingRecommendationConfiguration.upsert({
    where: { id: "default" },
    update: {
      isEnabled: Boolean(body.isEnabled),
      minResults,
      maxResults,
      defaultResults,
      ...weights,
      includeMadeToOrder: Boolean(body.includeMadeToOrder),
      includeOutOfStock: Boolean(body.includeOutOfStock),
      showMatchPercentage: Boolean(body.showMatchPercentage),
      showExplanation: Boolean(body.showExplanation),
    },
    create: {
      id: "default",
      isEnabled: Boolean(body.isEnabled),
      minResults,
      maxResults,
      defaultResults,
      ...weights,
      includeMadeToOrder: Boolean(body.includeMadeToOrder),
      includeOutOfStock: Boolean(body.includeOutOfStock),
      showMatchPercentage: Boolean(body.showMatchPercentage),
      showExplanation: Boolean(body.showExplanation),
    },
  });

  return NextResponse.json({ ok: true, config: updated });
}
