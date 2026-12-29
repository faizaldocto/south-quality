import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ADMIN_ROLES = ["SUPER_ADMIN", "OWNER"];

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.isEnabled === "boolean") data.isEnabled = body.isEnabled;
  if (typeof body.displayName === "string") data.displayName = body.displayName;
  if (body.minAmount !== undefined) data.minAmount = body.minAmount === null ? null : Number(body.minAmount);
  if (body.maxAmount !== undefined) data.maxAmount = body.maxAmount === null ? null : Number(body.maxAmount);

  const updated = await db.paymentSetting.update({
    where: { id: body.id },
    data,
  });

  return NextResponse.json({ ok: true, setting: updated });
}
