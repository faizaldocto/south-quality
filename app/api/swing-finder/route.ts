import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { auth } from "@/lib/auth";
import { SwingRecommendationService } from "@/services/swing-recommendation.service";

// Simple in-memory rate limiter per IP (60 requests / minute)
const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 60) return false;
  entry.count++;
  return true;
}

export async function GET() {
  const data = await SwingRecommendationService.getQuestionnaire();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many recommendation requests. Please try again in a moment." },
      { status: 429 }
    );
  }

  const session = await auth();
  const body = await request.json();
  const validation = SwingRecommendationService.validateAnswers(body.answers ?? body);

  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const sessionToken =
    typeof body.sessionToken === "string" && body.sessionToken.length >= 8
      ? body.sessionToken
      : crypto.randomUUID();

  const result = await SwingRecommendationService.generateRecommendations(
    validation.answers
  );

  const scores = Object.fromEntries(
    result.recommendations.map((r) => [r.id, r.matchScore])
  );

  await SwingRecommendationService.trackEvent({
    sessionToken,
    userId: session?.user?.id,
    eventType: "COMPLETED",
    answers: validation.answers,
    recommendedProductIds: result.recommendations.map((r) => r.id),
    scores,
  });

  await SwingRecommendationService.trackEvent({
    sessionToken,
    userId: session?.user?.id,
    eventType: "GENERATED",
    metadata: { count: result.recommendations.length },
  });

  return NextResponse.json({
    sessionToken,
    ...result,
  });
}
