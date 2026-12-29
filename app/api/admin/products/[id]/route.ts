import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "CONTENT_MANAGER"];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();

  const name = String(body.name || "").trim();
  const slug = String(body.slug || "").trim();
  const sku = String(body.sku || "").trim();

  if (!name || !slug || !sku) {
    return NextResponse.json(
      { error: "Name, slug, and SKU are required" },
      { status: 400 }
    );
  }

  const images: { url: string; altText?: string; isMain?: boolean }[] = Array.isArray(body.images)
    ? body.images
    : [];

  // Ensure exactly one main image if images exist
  const hasMain = images.some((i) => i.isMain);

  const updated = await db.$transaction(async (tx) => {
    const product = await tx.product.update({
      where: { id },
      data: {
        name,
        slug,
        sku,
        categoryId: body.categoryId || null,
        shortDescription: body.shortDescription || null,
        description: body.description || null,
        material: body.material || null,
        caneType: body.caneType || null,
        frameType: body.frameType || null,
        finish: body.finish || null,
        colour: body.colour || null,
        hasCushion: Boolean(body.hasCushion),
        isIndoor: Boolean(body.isIndoor),
        isOutdoor: Boolean(body.isOutdoor),
        assemblyRequired: Boolean(body.assemblyRequired),
        careInstructions: body.careInstructions || null,
        warrantyInfo: body.warrantyInfo || null,
        regularPrice: Number(body.regularPrice || 0),
        salePrice: body.salePrice !== "" && body.salePrice != null ? Number(body.salePrice) : null,
        status: body.status || "ACTIVE",
        showOnHomepage: Boolean(body.showOnHomepage),
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: Boolean(body.isNewArrival),
      },
    });

    await tx.productImage.deleteMany({ where: { productId: id } });

    if (images.length > 0) {
      await tx.productImage.createMany({
        data: images.map((img, idx) => {
          const isMain = hasMain ? Boolean(img.isMain) : idx === 0;
          return {
            productId: id,
            url: img.url,
            altText: img.altText || name,
            type: isMain ? "MAIN" : "GALLERY",
            isMain,
            sortOrder: idx,
          };
        }),
      });
    }

    if (body.swingAttributes && typeof body.swingAttributes === "object") {
      const sa = body.swingAttributes;
      const payload = {
        isEligible: Boolean(sa.isEligible),
        swingSubtype: sa.swingSubtype || null,
        seats: sa.seats ? Number(sa.seats) : null,
        maxWeightKg: sa.maxWeightKg ? Number(sa.maxWeightKg) : null,
        capacityVerification: sa.capacityVerification || "NOT_VERIFIED",
        dimensionUnit: sa.dimensionUnit || "CM",
        overallWidth: sa.overallWidth ? Number(sa.overallWidth) : null,
        overallDepth: sa.overallDepth ? Number(sa.overallDepth) : null,
        overallHeight: sa.overallHeight ? Number(sa.overallHeight) : null,
        indoorSuitable: Boolean(sa.indoorSuitable),
        balconySuitable: Boolean(sa.balconySuitable),
        terraceSuitable: Boolean(sa.terraceSuitable),
        gardenSuitable: Boolean(sa.gardenSuitable),
        outdoorSuitable: Boolean(sa.outdoorSuitable),
        standIncluded: Boolean(sa.standIncluded),
        requiresMetalStand: Boolean(sa.requiresMetalStand),
        requiresCeilingInstall: Boolean(sa.requiresCeilingInstall),
        cushionIncluded: Boolean(sa.cushionIncluded),
        backSupport: Boolean(sa.backSupport),
        armrest: Boolean(sa.armrest),
        ergonomicDesign: Boolean(sa.ergonomicDesign),
        isFeaturedRec: Boolean(sa.isFeaturedRec),
        priority: Number(sa.priority || 0),
        excludeFromRec: Boolean(sa.excludeFromRec),
      };
      await tx.swingProductAttributes.upsert({
        where: { productId: id },
        update: payload,
        create: { productId: id, ...payload },
      });
    }

    return product;
  });

  return NextResponse.json({ ok: true, id: updated.id, slug: updated.slug });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await db.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

