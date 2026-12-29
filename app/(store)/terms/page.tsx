import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | South Quality Cane Furniture",
  description: "Terms and conditions for South Quality Cane Furniture.",
};

export default function TermsPage() {
  return (
    <div className="bg-ivory-50 min-h-screen">
      <div className="bg-forest-900 text-ivory-100 py-12">
        <div className="container-site">
          <h1 className="font-playfair text-4xl font-bold mb-2">
            Terms &amp; Conditions
          </h1>
          <p className="text-ivory-300">Last updated: December 2024</p>
        </div>
      </div>

      <div className="container-site py-12 max-w-3xl">
        <div className="bg-white rounded-2xl border border-cane-100 shadow-sm p-8 space-y-8 text-cane-700 leading-relaxed text-sm">
          <p>
            By accessing or placing an order on the South Quality Cane Furniture
            website, you agree to these terms. Please read them carefully.
          </p>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              1. Products & Pricing
            </h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>All prices are listed in Indian Rupees (INR) and include applicable taxes.</li>
              <li>We reserve the right to change prices without prior notice. The price at the time of order confirmation is final.</li>
              <li>Product images are for illustration. Actual items may vary slightly in colour or texture due to the natural materials used.</li>
              <li>All handmade items have minor natural variations — this is part of their character, not a defect.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              2. Orders & Payment
            </h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>An order is confirmed once payment is received (or for COD, once the order is accepted).</li>
              <li>We reserve the right to cancel orders if stock is unavailable, payment fails, or the delivery location is outside our service area.</li>
              <li>Prices and product availability are subject to change without notice.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              3. Delivery
            </h2>
            <ul className="space-y-2 list-disc list-inside">
              <li>Delivery timelines are estimates and are not guaranteed. Delays may occur due to courier issues, weather, or high demand.</li>
              <li>We are not liable for delays caused by third-party courier services.</li>
              <li>Delivery is to the address provided at checkout. We are not responsible for failed deliveries due to incorrect addresses.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              4. Returns & Refunds
            </h2>
            <p>
              Please refer to our{" "}
              <a
                href="/returns"
                className="text-forest-700 hover:text-forest-900 font-medium underline underline-offset-2"
              >
                Returns &amp; Refunds Policy
              </a>{" "}
              for full details.
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              5. Intellectual Property
            </h2>
            <p>
              All content on this website, including product images, descriptions,
              and designs, is the property of South Quality Cane Furniture and
              may not be reproduced without permission.
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              6. Limitation of Liability
            </h2>
            <p>
              To the extent permitted by law, we are not liable for any indirect,
              incidental, or consequential damages arising from use of our
              products or services.
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              7. Governing Law
            </h2>
            <p>
              These terms are governed by the laws of India. Any disputes shall
              be subject to the jurisdiction of courts in Tamil Nadu.
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              8. Contact
            </h2>
            <p>
              For any questions about these terms, contact us on WhatsApp at{" "}
              <a
                href="https://wa.me/919751141124"
                className="text-forest-700 hover:text-forest-900 font-medium"
                target="_blank"
                rel="noopener noreferrer"
              >
                +91 97511 41124
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
