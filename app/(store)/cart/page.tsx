import type { Metadata } from "next";
import { getCartContext } from "@/lib/cart";
import { CartView } from "@/components/store/CartView";

export const metadata: Metadata = {
  title: "Shopping Cart | South Quality Cane Furniture",
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const { cart } = await getCartContext();

  const items = (cart?.items ?? []).map((item) => {
    const unitPrice = item.product.salePrice
      ? Number(item.product.salePrice)
      : Number(item.product.regularPrice);
    return {
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      slug: item.product.slug,
      imageUrl: item.product.images[0]?.url ?? null,
      quantity: item.quantity,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
    };
  });

  return (
    <div className="bg-ivory-50 min-h-screen py-8 md:py-12">
      <div className="container-site">
        <h1 className="font-playfair text-3xl font-bold text-forest-800 mb-6">
          Your Shopping Cart
        </h1>
        <CartView initialItems={items} />
      </div>
    </div>
  );
}
