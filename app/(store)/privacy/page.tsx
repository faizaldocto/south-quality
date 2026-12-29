import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | South Quality Cane Furniture",
  description: "Privacy policy for South Quality Cane Furniture.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-ivory-50 min-h-screen">
      <div className="bg-forest-900 text-ivory-100 py-12">
        <div className="container-site">
          <h1 className="font-playfair text-4xl font-bold mb-2">
            Privacy Policy
          </h1>
          <p className="text-ivory-300">Last updated: December 2024</p>
        </div>
      </div>

      <div className="container-site py-12 max-w-3xl">
        <div className="bg-white rounded-2xl border border-cane-100 shadow-sm p-8 space-y-8 text-cane-700 leading-relaxed text-sm">
          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              1. Information We Collect
            </h2>
            <p>When you use our website or place an order, we may collect:</p>
            <ul className="mt-2 space-y-1 list-disc list-inside">
              <li>Name and contact details (phone number, email address)</li>
              <li>Delivery address</li>
              <li>Order history and preferences</li>
              <li>Payment confirmation references (we do not store card numbers)</li>
              <li>Basic usage data (pages visited, device type)</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              2. How We Use Your Information
            </h2>
            <ul className="space-y-1 list-disc list-inside">
              <li>To process and fulfil your orders</li>
              <li>To communicate about your order status and delivery</li>
              <li>To respond to enquiries and provide customer support</li>
              <li>To improve our website and product offerings</li>
              <li>To send promotional updates if you have opted in</li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              3. Data Sharing
            </h2>
            <p>
              We do not sell or rent your personal data. We share information
              only with:
            </p>
            <ul className="mt-2 space-y-1 list-disc list-inside">
              <li>
                <strong className="text-cane-800">ST Courier</strong> — to fulfil and track your delivery
              </li>
              <li>
                <strong className="text-cane-800">Razorpay</strong> — for secure payment processing (subject to their privacy policy)
              </li>
              <li>
                Government or legal authorities if required by law
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              4. Data Security
            </h2>
            <p>
              We use industry-standard measures to protect your data, including
              HTTPS encryption, secure password hashing, and access controls.
              Payment details are handled entirely by Razorpay and are never
              stored on our servers.
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              5. Cookies
            </h2>
            <p>
              We use essential cookies to maintain your session (login state,
              cart contents). We do not use third-party advertising or tracking
              cookies.
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              6. Your Rights
            </h2>
            <p>You have the right to:</p>
            <ul className="mt-2 space-y-1 list-disc list-inside">
              <li>Access the personal data we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your account and data</li>
              <li>Opt out of promotional communications at any time</li>
            </ul>
            <p className="mt-2">
              To exercise these rights, contact us on WhatsApp (+91 97511 41124).
            </p>
          </section>

          <section>
            <h2 className="font-playfair text-xl font-semibold text-cane-900 mb-3">
              7. Contact
            </h2>
            <p>
              For privacy-related questions, contact us at:
              <br />
              <strong className="text-cane-800">WhatsApp:</strong>{" "}
              <a
                href="https://wa.me/919751141124"
                className="text-forest-700 hover:text-forest-900 font-medium"
                target="_blank"
                rel="noopener noreferrer"
              >
                +91 97511 41124
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
