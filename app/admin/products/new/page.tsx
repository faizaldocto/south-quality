import { db } from "@/lib/db";
import { ProductEditor } from "@/components/admin/ProductEditor";

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage() {
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return (
    <ProductEditor
      mode="create"
      categories={categories}
      initialData={{
        name: "",
        slug: "",
        sku: "",
        categoryId: categories[0]?.id ?? "",
        status: "ACTIVE",
        regularPrice: 0,
        salePrice: "",
        shortDescription: "",
        description: "",
        material: "Natural Cane & Bamboo",
        caneType: "Seasoned Assam & South Indian Cane",
        frameType: "",
        finish: "Natural Gloss Polish",
        colour: "Natural Cane",
        hasCushion: false,
        isIndoor: true,
        isOutdoor: false,
        assemblyRequired: false,
        careInstructions: "Wipe with a dry or slightly damp cloth. Avoid prolonged direct rain.",
        warrantyInfo: "",
        showOnHomepage: true,
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        images: [],
      }}
    />
  );
}

