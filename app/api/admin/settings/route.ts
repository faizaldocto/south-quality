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
  if (!Array.isArray(body.settings)) {
    return NextResponse.json({ error: "settings array required" }, { status: 400 });
  }

  await Promise.all(
    body.settings.map((item: { key: string; value: unknown }) =>
      db.siteSetting.upsert({
        where: { key: item.key },
        update: { value: item.value as never, updatedBy: session.user.id },
        create: {
          key: item.key,
          value: item.value as never,
          group: item.key.split(".")[0] || "general",
          label: item.key,
          updatedBy: session.user.id,
        },
      })
    )
  );

  return NextResponse.json({ ok: true });
}
