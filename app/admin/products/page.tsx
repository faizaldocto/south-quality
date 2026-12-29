import { db } from "@/lib/db";
import { HomepageCarouselManager } from "@/components/admin/HomepageCarouselManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, settings] = await Promise.all([
    db.product.findMany({
      include: {
        images: { where: { isMain: true }, take: 1 },
        category: { select: { name: true, slug: true } },
      },
      orderBy: [{ createdAt: "desc" }],
    }),
    db.siteSetting.findMany({
      where: {
        key: { in: ["homepage.carouselEnabled", "homepage.carouselTitle"] },
      },
    }),
  ]);

  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const carouselEnabled = settingsMap["homepage.carouselEnabled"] !== false;
  const carouselTitle =
    typeof settingsMap["homepage.carouselTitle"] === "string" &&
    settingsMap["homepage.carouselTitle"].trim().length > 0
      ? settingsMap["homepage.carouselTitle"]
      : "Featured Cane Collection";

  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    regularPrice: Number(p.regularPrice),
    status: p.status,
    showOnHomepage: p.showOnHomepage,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    imageUrl: p.images[0]?.url ?? null,
    categoryName: p.category?.name ?? "Uncategorized",
    categorySlug: p.category?.slug ?? "",
  }));

  return (
    <HomepageCarouselManager
      initialProducts={rows}
      initialCarouselEnabled={carouselEnabled}
      initialCarouselTitle={carouselTitle}
    />
  );
}
