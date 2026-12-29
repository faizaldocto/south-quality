import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "FAQ | South Quality Cane Furniture",
  description:
    "Frequently asked questions about ordering, delivery, payment, and caring for your cane furniture.",
};

const FAQS = [
  {
    section: "Ordering & Products",
    items: [
      {
        q: "Are your products handmade?",
        a: "Yes, every piece is handcrafted by skilled artisans at our workshop in Tamil Nadu. We do not sell mass-produced furniture.",
      },
      {
        q: "Can I place a custom order?",
        a: "Absolutely. We accept custom orders for size, colour, and design variations. Contact us on WhatsApp (+91 97511 41124) with your requirements and we'll provide a quote.",
      },
      {
        q: "What materials do you use?",
        a: "We use natural cane, bamboo, and rattan, sourced responsibly. Some pieces also feature wooden frames with cane weaving.",
      },
      {
        q: "How do I know if a product is in stock?",
        a: "Stock status is shown on each product page. If a product shows 'Out of Stock', you can WhatsApp us to check availability or expected restock.",
      },
      {
        q: "Do products come assembled?",
        a: "Most items are delivered assembled or require minimal setup. Product pages mention assembly requirements where applicable.",
      },
    ],
  },
  {
    section: "Delivery & Shipping",
    items: [
      {
        q: "Which states do you deliver to?",
        a: "We deliver across Tamil Nadu, Puducherry, Kerala, Karnataka, Andhra Pradesh, Telangana, and Maharashtra. Contact us for other locations.",
      },
      {
        q: "How long does delivery take?",
        a: "Typically 3–5 business days after dispatch. Orders to Chennai take approximately 4 days. Larger custom pieces may take longer.",
      },
      {
        q: "Which courier service do you use?",
        a: "We ship via ST Courier, which provides reliable service across South India.",
      },
      {
        q: "Can I track my order?",
        a: "Yes. Once shipped, you will receive a tracking number. You can track your order on our Track Order page or contact us on WhatsApp.",
      },
      {
        q: "Is there a shipping charge?",
        a: "Shipping charges depend on the product size and delivery location. The charge is shown at checkout before you confirm the order.",
      },
    ],
  },
  {
    section: "Payment",
    items: [
      {
        q: "What payment methods do you accept?",
        a: "We accept Google Pay, PhonePe, Net Banking, and Cash on Delivery (COD). COD is available for select locations and order values.",
      },
      {
        q: "Is online payment safe?",
        a: "Yes. Online payments are processed securely via Razorpay, a PCI-DSS compliant payment gateway. We never store your card details.",
      },
      {
        q: "Can I pay in installments?",
        a: "We don't offer installment plans directly, but some bank cards may offer EMI through Razorpay at checkout.",
      },
    ],
  },
  {
    section: "Care & Maintenance",
    items: [
      {
        q: "How do I care for cane furniture?",
        a: "Wipe with a dry or slightly damp cloth. Avoid prolonged exposure to direct sunlight or heavy rain. Applying linseed oil once a year helps preserve the natural finish.",
      },
      {
        q: "Can cane furniture be used outdoors?",
        a: "Some of our pieces are designed for covered outdoor use (verandah, patio). Check the product page — it will indicate indoor/outdoor suitability.",
      },
      {
        q: "What if my furniture develops a creak?",
        a: "Natural cane can develop slight sounds with seasonal changes in humidity. This is normal. Contact us on WhatsApp and we'll advise on the right fix.",
      },
    ],
  },
  {
    section: "Returns & Refunds",
    items: [
      {
        q: "What is your return policy?",
        a: "We accept returns within 7 days of delivery for manufacturing defects or items damaged in transit. Contact us with photos of the issue.",
      },
      {
        q: "What if my order arrives damaged?",
        a: "Please take photos immediately and WhatsApp us within 48 hours of delivery. We'll arrange a replacement or refund.",
      },
      {
        q: "Are custom orders returnable?",
        a: "Custom-made orders cannot be returned unless there is a manufacturing defect, since they are made specifically to your specifications.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="bg-ivory-50 min-h-screen">
      <div className="bg-forest-900 text-ivory-100 py-12">
        <div className="container-site">
          <h1 className="font-playfair text-4xl font-bold mb-2">
            Frequently Asked Questions
          </h1>
          <p className="text-ivory-300">
            Everything you need to know about our products, delivery, and
            policies.
          </p>
        </div>
      </div>

      <div className="container-site py-12 max-w-4xl">
        <div className="space-y-12">
          {FAQS.map((section) => (
            <div key={section.section}>
              <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-5 pb-2 border-b border-cane-200">
                {section.section}
              </h2>
              <div className="space-y-4">
                {section.items.map((item) => (
                  <details
                    key={item.q}
                    className="bg-white rounded-xl border border-cane-100 shadow-sm group"
                  >
                    <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer list-none font-medium text-cane-900 hover:text-forest-700 transition-colors">
                      {item.q}
                      <span className="text-cane-400 group-open:rotate-180 transition-transform flex-shrink-0">
                        ▾
                      </span>
                    </summary>
                    <div className="px-5 pb-5 text-cane-600 text-sm leading-relaxed border-t border-cane-50 pt-3">
                      {item.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Still have questions */}
        <div className="mt-14 bg-forest-800 text-white rounded-2xl p-8 text-center">
          <h3 className="font-playfair text-2xl font-semibold mb-2">
            Still have a question?
          </h3>
          <p className="text-ivory-300 mb-6">
            We&apos;re happy to help. The fastest way to reach us is WhatsApp.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <a
              href="https://wa.me/919751141124?text=Hi%2C%20I%20have%20a%20question."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-400 transition-colors"
            >
              <MessageCircle size={18} />
              WhatsApp Us
            </a>
            <Link
              href="/contact"
              className="border border-ivory-300 text-ivory-200 px-6 py-3 rounded-xl font-semibold hover:bg-forest-700 transition-colors"
            >
              Send Enquiry
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
