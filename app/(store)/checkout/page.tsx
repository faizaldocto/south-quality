import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCartContext } from "@/lib/cart";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout | South Quality Cane Furniture",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [session, { cart }, paymentSettings, zone] = await Promise.all([
    auth(),
    getCartContext(),
    db.paymentSetting.findMany({
      where: { isEnabled: true },
      orderBy: { sortOrder: "asc" },
    }),
    db.deliveryZone.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const items = (cart?.items ?? []).map((item) => {
    const unitPrice = item.product.salePrice
      ? Number(item.product.salePrice)
      : Number(item.product.regularPrice);
    return {
      id: item.id,
      name: item.product.name,
      quantity: item.quantity,
      unitPrice,
      imageUrl: item.product.images[0]?.url ?? null,
    };
  });

  if (items.length === 0) {
    return (
      <div className="bg-ivory-50 min-h-screen py-14">
        <div className="container-site max-w-lg mx-auto text-center bg-white rounded-2xl border border-cane-100 p-8">
          <h1 className="font-playfair text-2xl font-bold text-forest-800 mb-2">
            Your cart is empty
          </h1>
          <p className="text-sm text-cane-500 mb-6">
            Add some cane furniture to your cart before checking out.
          </p>
          <Link
            href="/products"
            className="inline-block bg-forest-700 hover:bg-forest-800 text-white px-6 py-3 rounded-xl font-semibold text-sm"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  let shippingCharge = zone ? Number(zone.baseCharge) : 0;
  if (zone?.freeShippingAbove && subtotal >= Number(zone.freeShippingAbove)) {
    shippingCharge = 0;
  }

  const razorpayEnabled = paymentSettings.some((p) => p.method === "RAZORPAY");
  const paymentOptions =
    paymentSettings.length > 0
      ? paymentSettings.map((p) => ({ method: p.method, displayName: p.displayName }))
      : [
          { method: "GOOGLE_PAY", displayName: "Google Pay" },
          { method: "PHONE_PE", displayName: "PhonePe" },
          { method: "CASH_ON_DELIVERY", displayName: "Cash on Delivery" },
        ];

  return (
    <div className="bg-ivory-50 min-h-screen py-8 md:py-12">
      <div className="container-site">
        <h1 className="font-playfair text-3xl font-bold text-forest-800 mb-6">
          Checkout
        </h1>
        <CheckoutForm
          items={items}
          subtotal={subtotal}
          shippingCharge={shippingCharge}
          paymentOptions={paymentOptions}
          gatewayEnabled={razorpayEnabled}
          defaultUser={session?.user}
        />
      </div>
    </div>
  );
}
