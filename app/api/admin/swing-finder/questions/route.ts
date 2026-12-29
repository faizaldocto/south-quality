import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "CONTENT_MANAGER"];

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const title = String(body.title || "").trim();
  const key =
    String(body.key || "").trim() ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .slice(0, 40);

  if (!title || !key) {
    return NextResponse.json({ error: "Title and key are required" }, { status: 400 });
  }

  const maxOrder = await db.swingRecommendationQuestion.aggregate({
    _max: { sortOrder: true },
  });

  const created = await db.swingRecommendationQuestion.create({
    data: {
      key,
      title,
      subtitle: body.subtitle || null,
      type: body.type || "SINGLE_SELECT",
      isRequired: Boolean(body.isRequired ?? true),
      isActive: true,
      sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
      conditionJson: body.conditionJson ?? undefined,
      options: Array.isArray(body.options)
        ? {
            create: body.options.map((o: { value: string; label: string }, idx: number) => ({
              value: o.value,
              label: o.label,
              sortOrder: idx + 1,
              isActive: true,
            })),
          }
        : undefined,
    },
    include: { options: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ ok: true, question: created });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // Option toggle/edit
  if (body.target === "option" && body.optionId) {
    const updated = await db.swingRecommendationOption.update({
      where: { id: body.optionId },
      data: {
        ...(typeof body.label === "string" ? { label: body.label } : {}),
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
      },
    });
    return NextResponse.json({ ok: true, option: updated });
  }

  // Add option to question
  if (body.target === "addOption" && body.questionId) {
    const label = String(body.label || "").trim();
    const value =
      String(body.value || "").trim().toUpperCase() ||
      label.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
    if (!label) return NextResponse.json({ error: "Label required" }, { status: 400 });

    const count = await db.swingRecommendationOption.count({
      where: { questionId: body.questionId },
    });
    const option = await db.swingRecommendationOption.create({
      data: {
        questionId: body.questionId,
        value,
        label,
        sortOrder: count + 1,
        isActive: true,
      },
    });
    return NextResponse.json({ ok: true, option });
  }

  // Question update
  if (body.id) {
    const updated = await db.swingRecommendationQuestion.update({
      where: { id: body.id },
      data: {
        ...(typeof body.title === "string" ? { title: body.title } : {}),
        ...(typeof body.subtitle === "string" ? { subtitle: body.subtitle } : {}),
        ...(typeof body.isRequired === "boolean" ? { isRequired: body.isRequired } : {}),
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(typeof body.sortOrder === "number" ? { sortOrder: body.sortOrder } : {}),
        ...(typeof body.type === "string" ? { type: body.type } : {}),
      },
    });
    return NextResponse.json({ ok: true, question: updated });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  await db.swingRecommendationQuestion.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
