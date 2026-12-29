import type { Metadata } from "next";
import Link from "next/link";
import { Truck, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Delivery Information | South Quality Cane Furniture",
  description:
    "Delivery zones, shipping timelines, and courier information for South Quality Cane Furniture orders.",
};

const DELIVERY_ZONES = [
  { state: "Tamil Nadu", time: "2–4 business days", notes: "Including Chennai, Coimbatore, Madurai, Salem" },
  { state: "Puducherry", time: "2–3 business days", notes: "Adjacent to Tamil Nadu" },
  { state: "Kerala", time: "3–5 business days", notes: "Thiruvananthapuram, Kochi, Kozhikode and more" },
  { state: "Karnataka", time: "3–5 business days", notes: "Bangalore, Mysore, Mangalore and more" },
  { state: "Andhra Pradesh", time: "4–6 business days", notes: "Vijayawada, Visakhapatnam and more" },
  { state: "Telangana", time: "4–6 business days", notes: "Hyderabad and surrounding areas" },
  { state: "Maharashtra", time: "5–7 business days", notes: "Mumbai, Pune and major cities" },
];

export default function DeliveryPage() {
  return (
    <div className="bg-ivory-50 min-h-screen">
      <div className="bg-forest-900 text-ivory-100 py-12">
        <div className="container-site">
          <h1 className="font-playfair text-4xl font-bold mb-2">
            Delivery Information
          </h1>
          <p className="text-ivory-300">
            Shipping zones, timelines, and what to expect when you order.
          </p>
        </div>
      </div>

      <div className="container-site py-12 max-w-4xl space-y-10">
        {/* Courier */}
        <section className="bg-white rounded-2xl border border-cane-100 shadow-sm p-6">
          <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-4">
            Our Courier Partner
          </h2>
          <div className="flex items-start gap-4">
            <Truck size={26} className="text-forest-700 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-cane-800">ST Courier</p>
              <p className="text-cane-600 text-sm mt-1">
                We ship all orders via ST Courier, which provides reliable
                service across South India. Once your order is dispatched, you
                will receive a tracking number via WhatsApp.
              </p>
            </div>
          </div>
        </section>

        {/* Delivery zones table */}
        <section>
          <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-4">
            Estimated Delivery Times
          </h2>
          <div className="bg-white rounded-2xl border border-cane-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-forest-800 text-white">
                <tr>
                  <th className="text-left px-5 py-3 font-medium">State</th>
                  <th className="text-left px-5 py-3 font-medium">Est. Delivery</th>
                  <th className="text-left px-5 py-3 font-medium hidden md:table-cell">Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cane-50">
                {DELIVERY_ZONES.map((zone, idx) => (
                  <tr key={zone.state} className={idx % 2 === 0 ? "bg-white" : "bg-ivory-50"}>
                    <td className="px-5 py-3 font-medium text-cane-800">{zone.state}</td>
                    <td className="px-5 py-3 text-forest-700 font-medium">{zone.time}</td>
                    <td className="px-5 py-3 text-cane-500 hidden md:table-cell">{zone.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-cane-400 mt-2">
            * Delivery times are estimates and may vary during peak seasons or due to courier delays.
          </p>
        </section>

        {/* Shipping charges */}
        <section className="bg-white rounded-2xl border border-cane-100 shadow-sm p-6">
          <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-4">
            Shipping Charges
          </h2>
          <div className="text-cane-700 space-y-3 text-sm">
            <p>
              Shipping charges are calculated based on the size and weight of
              the item, and the delivery location. The charge will be shown at
              checkout before you confirm your order.
            </p>
            <p>
              For large items (sofa sets, swing chairs), shipping charges may
              be higher due to volumetric weight. We recommend contacting us on
              WhatsApp for a shipping estimate before ordering.
            </p>
            <p>
              <strong className="text-cane-800">Free delivery</strong> may be
              available on select orders above a minimum value. Check the
              checkout page or ask us on WhatsApp.
            </p>
          </div>
        </section>

        {/* Order tracking */}
        <section className="bg-white rounded-2xl border border-cane-100 shadow-sm p-6">
          <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-4">
            Tracking Your Order
          </h2>
          <div className="text-cane-700 text-sm space-y-3">
            <p>
              Once your order is dispatched, we will send your ST Courier
              tracking number via WhatsApp. You can use this to track your
              shipment.
            </p>
            <p>
              You can also track your order using your order number and phone
              number on our{" "}
              <Link
                href="/track-order"
                className="text-forest-700 font-medium hover:text-forest-900 underline underline-offset-2"
              >
                Track Order
              </Link>{" "}
              page.
            </p>
          </div>
        </section>

        {/* CTA */}
        <div className="bg-cane-50 border border-cane-200 rounded-2xl p-6 text-center">
          <p className="text-cane-700 mb-4">
            Have a delivery question? We&apos;re on WhatsApp.
          </p>
          <a
            href="https://wa.me/919751141124?text=Hi%2C%20I%20have%20a%20delivery%20question."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transition-colors"
          >
            <MessageCircle size={18} />
            WhatsApp Us
          </a>
        </div>
      </div>
    </div>
  );
}
