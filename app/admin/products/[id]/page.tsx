import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductEditor } from "@/components/admin/ProductEditor";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
        swingAttributes: true,
      },
    }),
    db.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) notFound();

  return (
    <ProductEditor
      mode="edit"
      categories={categories}
      initialData={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        categoryId: product.categoryId ?? "",
        status: product.status,
        regularPrice: Number(product.regularPrice),
        salePrice: product.salePrice ? String(Number(product.salePrice)) : "",
        shortDescription: product.shortDescription ?? "",
        description: product.description ?? "",
        material: product.material ?? "",
        caneType: product.caneType ?? "",
        frameType: product.frameType ?? "",
        finish: product.finish ?? "",
        colour: product.colour ?? "",
        hasCushion: product.hasCushion,
        isIndoor: product.isIndoor,
        isOutdoor: product.isOutdoor,
        assemblyRequired: product.assemblyRequired,
        careInstructions: product.careInstructions ?? "",
        warrantyInfo: product.warrantyInfo ?? "",
        showOnHomepage: product.showOnHomepage,
        isFeatured: product.isFeatured,
        isBestSeller: product.isBestSeller,
        isNewArrival: product.isNewArrival,
        images: product.images.map((img) => ({
          url: img.url,
          altText: img.altText ?? product.name,
          isMain: img.isMain,
        })),
        swingAttributes: {
          isEligible: product.swingAttributes?.isEligible ?? false,
          swingSubtype: product.swingAttributes?.swingSubtype ?? "TRADITIONAL",
          seats: product.swingAttributes?.seats ? String(product.swingAttributes.seats) : "",
          maxWeightKg: product.swingAttributes?.maxWeightKg
            ? String(product.swingAttributes.maxWeightKg)
            : "",
          capacityVerification:
            product.swingAttributes?.capacityVerification ?? "NOT_VERIFIED",
          dimensionUnit: product.swingAttributes?.dimensionUnit ?? "CM",
          overallWidth: product.swingAttributes?.overallWidth
            ? String(Number(product.swingAttributes.overallWidth))
            : "",
          overallDepth: product.swingAttributes?.overallDepth
            ? String(Number(product.swingAttributes.overallDepth))
            : "",
          overallHeight: product.swingAttributes?.overallHeight
            ? String(Number(product.swingAttributes.overallHeight))
            : "",
          indoorSuitable: product.swingAttributes?.indoorSuitable ?? true,
          balconySuitable: product.swingAttributes?.balconySuitable ?? true,
          terraceSuitable: product.swingAttributes?.terraceSuitable ?? false,
          gardenSuitable: product.swingAttributes?.gardenSuitable ?? false,
          outdoorSuitable: product.swingAttributes?.outdoorSuitable ?? false,
          standIncluded: product.swingAttributes?.standIncluded ?? false,
          requiresMetalStand: product.swingAttributes?.requiresMetalStand ?? false,
          requiresCeilingInstall: product.swingAttributes?.requiresCeilingInstall ?? false,
          cushionIncluded: product.swingAttributes?.cushionIncluded ?? false,
          backSupport: product.swingAttributes?.backSupport ?? true,
          armrest: product.swingAttributes?.armrest ?? false,
          ergonomicDesign: product.swingAttributes?.ergonomicDesign ?? false,
          isFeaturedRec: product.swingAttributes?.isFeaturedRec ?? false,
          priority: product.swingAttributes?.priority ?? 0,
          excludeFromRec: product.swingAttributes?.excludeFromRec ?? false,
        },
      }}
    />
  );
}

