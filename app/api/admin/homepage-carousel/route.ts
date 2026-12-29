import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "CONTENT_MANAGER"];

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // Update homepage carousel settings
  if (body.type === "settings") {
    const enabled = Boolean(body.carouselEnabled);
    const title =
      typeof body.carouselTitle === "string" && body.carouselTitle.trim()
        ? body.carouselTitle.trim()
        : "Featured Cane Collection";

    await Promise.all([
      db.siteSetting.upsert({
        where: { key: "homepage.carouselEnabled" },
        update: { value: enabled },
        create: {
          key: "homepage.carouselEnabled",
          value: enabled,
          group: "homepage",
          label: "Enable Homepage Product Carousel",
        },
      }),
      db.siteSetting.upsert({
        where: { key: "homepage.carouselTitle" },
        update: { value: title },
        create: {
          key: "homepage.carouselTitle",
          value: title,
          group: "homepage",
          label: "Homepage Carousel Heading",
        },
      }),
    ]);

    return NextResponse.json({ ok: true, carouselEnabled: enabled, carouselTitle: title });
  }

  // Toggle product visibility/badges
  if (body.type === "product" && typeof body.productId === "string") {
    const data: Record<string, boolean | string> = {};
    if (typeof body.showOnHomepage === "boolean") data.showOnHomepage = body.showOnHomepage;
    if (typeof body.isFeatured === "boolean") data.isFeatured = body.isFeatured;
    if (typeof body.isBestSeller === "boolean") data.isBestSeller = body.isBestSeller;
    if (body.status === "ACTIVE" || body.status === "INACTIVE") data.status = body.status;

    const updated = await db.product.update({
      where: { id: body.productId },
      data,
      select: {
        id: true,
        showOnHomepage: true,
        isFeatured: true,
        isBestSeller: true,
        status: true,
      },
    });

    return NextResponse.json({ ok: true, product: updated });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}
