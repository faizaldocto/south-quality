import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ADMIN_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER"];

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const code = String(body.code || "").trim().toUpperCase();
  const title = String(body.title || "").trim();
  if (!code || !title) {
    return NextResponse.json({ error: "Code and title are required" }, { status: 400 });
  }

  const coupon = await db.coupon.create({
    data: {
      code,
      title,
      description: body.description || null,
      type: body.type || "PERCENTAGE",
      value: Number(body.value || 0),
      minCartValue: body.minCartValue ? Number(body.minCartValue) : null,
      freeShipping: Boolean(body.freeShipping),
      isActive: true,
    },
  });

  return NextResponse.json({ ok: true, coupon });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const updated = await db.coupon.update({
    where: { id: body.id },
    data: { isActive: Boolean(body.isActive) },
  });

  return NextResponse.json({ ok: true, coupon: updated });
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await db.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
