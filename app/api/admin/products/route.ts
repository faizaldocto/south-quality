import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const ALLOWED_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "CONTENT_MANAGER"];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const name = String(body.name || "").trim();
  const sku = String(body.sku || "").trim() || `SQ-${Date.now()}`;
  const slug = String(body.slug || "").trim() || slugify(name);

  if (!name || !slug) {
    return NextResponse.json({ error: "Product name is required" }, { status: 400 });
  }

  const images: { url: string; altText?: string; isMain?: boolean }[] = Array.isArray(body.images)
    ? body.images
    : [];

  const product = await db.product.create({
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
      isIndoor: body.isIndoor !== false,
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
      images: {
        create: images.map((img, idx) => ({
          url: img.url,
          altText: img.altText || name,
          type: img.isMain || idx === 0 ? "MAIN" : "GALLERY",
          isMain: Boolean(img.isMain ?? idx === 0),
          sortOrder: idx,
        })),
      },
      inventory: {
        create: {
          quantity: Number(body.stockQuantity ?? 10),
          lowStockThreshold: 3,
        },
      },
    },
  });

  return NextResponse.json({ ok: true, id: product.id, slug: product.slug });
}

