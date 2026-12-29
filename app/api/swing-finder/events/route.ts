import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { auth } from "@/lib/auth";
import { SwingRecommendationService } from "@/services/swing-recommendation.service";
import type { SwingEventType } from "@prisma/client";

const ALLOWED_EVENTS: SwingEventType[] = [
  "OPENED",
  "STARTED",
  "PRODUCT_CLICK",
  "ADD_TO_CART",
  "PURCHASE",
];

export async function POST(request: Request) {
  const session = await auth();
  const body = await request.json();
  const eventType = body.eventType as SwingEventType;

  if (!ALLOWED_EVENTS.includes(eventType)) {
    return NextResponse.json({ error: "Invalid eventType" }, { status: 400 });
  }

  const sessionToken =
    typeof body.sessionToken === "string" && body.sessionToken.length >= 8
      ? body.sessionToken
      : crypto.randomUUID();

  await SwingRecommendationService.trackEvent({
    sessionToken,
    userId: session?.user?.id,
    eventType,
    productId: typeof body.productId === "string" ? body.productId : undefined,
    metadata:
      body.metadata && typeof body.metadata === "object" ? body.metadata : undefined,
  });

  return NextResponse.json({ ok: true, sessionToken });
}
