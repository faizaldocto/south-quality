import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ADMIN_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "ORDER_STAFF"];

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  if (body.type === "courier" && body.id) {
    const updated = await db.courier.update({
      where: { id: body.id },
      data: {
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(typeof body.supportsCOD === "boolean" ? { supportsCOD: body.supportsCOD } : {}),
      },
    });
    return NextResponse.json({ ok: true, courier: updated });
  }

  if (body.type === "zone" && body.id) {
    const updated = await db.deliveryZone.update({
      where: { id: body.id },
      data: {
        ...(body.baseCharge !== undefined ? { baseCharge: Number(body.baseCharge) } : {}),
        ...(body.freeShippingAbove !== undefined
          ? { freeShippingAbove: body.freeShippingAbove === null || body.freeShippingAbove === "" ? null : Number(body.freeShippingAbove) }
          : {}),
        ...(body.estimatedDays !== undefined ? { estimatedDays: Number(body.estimatedDays) } : {}),
        ...(typeof body.codAvailable === "boolean" ? { codAvailable: body.codAvailable } : {}),
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
      },
    });
    return NextResponse.json({ ok: true, zone: updated });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}
