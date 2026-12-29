import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ADMIN_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "ORDER_STAFF", "SUPPORT_STAFF"];

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.orderId) {
    return NextResponse.json({ error: "orderId is required" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.status === "string") data.status = body.status;
  if (typeof body.paymentStatus === "string") data.paymentStatus = body.paymentStatus;
  if (body.status === "CONFIRMED") data.confirmedAt = new Date();
  if (body.status === "DELIVERED") data.deliveredAt = new Date();
  if (body.status === "CANCELLED") data.cancelledAt = new Date();

  const updated = await db.order.update({
    where: { id: body.orderId },
    data,
    select: { id: true, status: true, paymentStatus: true },
  });

  return NextResponse.json({ ok: true, order: updated });
}
