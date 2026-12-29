import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ADMIN_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER"];

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.inventoryId) {
    return NextResponse.json({ error: "inventoryId is required" }, { status: 400 });
  }

  const data: Record<string, number> = {};
  if (typeof body.quantity === "number" && body.quantity >= 0) {
    data.quantity = Math.floor(body.quantity);
  }
  if (typeof body.lowStockThreshold === "number" && body.lowStockThreshold >= 0) {
    data.lowStockThreshold = Math.floor(body.lowStockThreshold);
  }

  const updated = await db.inventory.update({
    where: { id: body.inventoryId },
    data,
    select: { id: true, quantity: true, lowStockThreshold: true },
  });

  return NextResponse.json({ ok: true, inventory: updated });
}
