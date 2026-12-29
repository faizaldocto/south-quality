import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Returns & Refunds | South Quality Cane Furniture",
  description:
    "Return and refund policy for South Quality Cane Furniture. 7-day return window for defects and damaged goods.",
};

export default function ReturnsPage() {
  return (
    <div className="bg-ivory-50 min-h-screen">
      <div className="bg-forest-900 text-ivory-100 py-12">
        <div className="container-site">
          <h1 className="font-playfair text-4xl font-bold mb-2">
            Returns &amp; Refunds
          </h1>
          <p className="text-ivory-300">
            Our commitment to your satisfaction. Last updated: December 2024.
          </p>
        </div>
      </div>

      <div className="container-site py-12 max-w-3xl">
        <div className="bg-white rounded-2xl border border-cane-100 shadow-sm p-8 space-y-8 text-cane-700 leading-relaxed">
          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              1. Return Eligibility
            </h2>
            <p>
              We accept returns within <strong>7 days</strong> of delivery for
              the following reasons:
            </p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-sm">
              <li>Manufacturing defects (structural damage, broken weave, loose joints)</li>
              <li>Items damaged during transit</li>
              <li>Wrong item delivered</li>
            </ul>
            <p className="mt-3 text-sm">
              To initiate a return, contact us on WhatsApp (+91 97511 41124)
              with clear photos of the issue within 48 hours of receiving the
              order.
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              2. Items Not Eligible for Return
            </h2>
            <ul className="space-y-2 list-disc list-inside text-sm">
              <li>Custom-made or made-to-order items (unless defective)</li>
              <li>Items with damage caused by improper use, water exposure, or negligence</li>
              <li>Items returned after 7 days from delivery</li>
              <li>Items without original packaging where packaging is required for safe return</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              3. Return Process
            </h2>
            <ol className="space-y-3 text-sm">
              <li className="flex gap-3">
                <span className="bg-forest-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
                <span>WhatsApp us (+91 97511 41124) with your order number and photos of the issue within 48 hours.</span>
              </li>
              <li className="flex gap-3">
                <span className="bg-forest-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
                <span>Our team will review and respond within 1–2 business days.</span>
              </li>
              <li className="flex gap-3">
                <span className="bg-forest-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
                <span>If approved, we&apos;ll arrange pickup or ask you to ship the item back (we cover return shipping for defective items).</span>
              </li>
              <li className="flex gap-3">
                <span className="bg-forest-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">4</span>
                <span>Refund or replacement is processed within 5–7 business days after we receive the returned item.</span>
              </li>
            </ol>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              4. Refunds
            </h2>
            <div className="space-y-3 text-sm">
              <p>
                Approved refunds are processed to the original payment method:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>UPI (Google Pay / PhonePe): 1–3 business days</li>
                <li>Net Banking: 5–7 business days</li>
                <li>Cash on Delivery orders: via UPI transfer to your preferred number</li>
              </ul>
              <p className="text-cane-500">
                Shipping charges are non-refundable unless the return is due to
                our error.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              5. Exchanges
            </h2>
            <p className="text-sm">
              We offer exchanges for defective or damaged items. If you&apos;d
              prefer a replacement over a refund, let us know when you contact
              us and we&apos;ll do our best to accommodate.
            </p>
          </section>

          <div className="border-t border-cane-100 pt-6 text-center">
            <p className="text-sm text-cane-500 mb-4">
              For any returns or refund queries, reach us on WhatsApp — it&apos;s the fastest way.
            </p>
            <a
              href="https://wa.me/919751141124?text=Hi%2C%20I%20need%20help%20with%20a%20return."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transition-colors"
            >
              <MessageCircle size={18} />
              Contact Us on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
