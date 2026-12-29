import type { Metadata } from "next";
import { MessageCircle, MapPin, Truck, CreditCard } from "lucide-react";
import { EnquiryForm } from "@/components/store/EnquiryForm";

export const metadata: Metadata = {
  title: "Contact Us | South Quality Cane Furniture",
  description:
    "Get in touch with South Quality Cane Furniture. WhatsApp, call, or send an enquiry for custom orders, pricing, and delivery.",
};

export default function ContactPage() {
  return (
    <div className="bg-ivory-50 min-h-screen">
      <div className="bg-forest-900 text-ivory-100 py-12">
        <div className="container-site">
          <h1 className="font-playfair text-4xl font-bold mb-2">Contact Us</h1>
          <p className="text-ivory-300">
            We&apos;re happy to help with pricing, custom orders, or anything else.
          </p>
        </div>
      </div>

      <div className="container-site py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Contact info */}
          <div className="space-y-8">
            <h2 className="font-playfair text-2xl font-semibold text-cane-900">
              Reach Us Directly
            </h2>

            <div className="space-y-5">
              {/* WhatsApp — primary */}
              <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex gap-4 items-start">
                <MessageCircle size={24} className="text-green-600 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-green-800 mb-1">
                    WhatsApp (Fastest)
                  </p>
                  <a
                    href="https://wa.me/919751141124?text=Hi!%20I%20have%20a%20question%20about%20your%20furniture."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-700 font-medium text-lg hover:text-green-900 transition-colors"
                  >
                    +91 97511 41124
                  </a>
                  <p className="text-green-600 text-sm mt-1">
                    Usually replies within a few hours
                  </p>
                  <a
                    href="https://wa.me/919751141124?text=Hi!%20I%20have%20a%20question%20about%20your%20furniture."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                  >
                    Open WhatsApp
                  </a>
                </div>
              </div>

              {/* Address */}
              <div className="bg-white border border-cane-100 rounded-2xl p-5 flex gap-4 items-start shadow-sm">
                <MapPin size={24} className="text-forest-700 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-cane-800 mb-1">Workshop Address</p>
                  <address className="not-italic text-cane-600 text-sm leading-relaxed">
                    NH 32, Thulasenthira Puram<br />
                    Near Sirkazhi / Mayiladuthurai<br />
                    Tamil Nadu, India
                  </address>
                </div>
              </div>

              {/* Shipping */}
              <div className="bg-white border border-cane-100 rounded-2xl p-5 flex gap-4 items-start shadow-sm">
                <Truck size={24} className="text-forest-700 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-cane-800 mb-1">Shipping</p>
                  <p className="text-cane-600 text-sm">
                    We ship via <strong>ST Courier</strong> across Tamil Nadu,
                    Puducherry, Kerala, Karnataka, Andhra Pradesh, Telangana,
                    and Maharashtra. Estimated delivery: 3–5 business days.
                  </p>
                </div>
              </div>

              {/* Payment */}
              <div className="bg-white border border-cane-100 rounded-2xl p-5 flex gap-4 items-start shadow-sm">
                <CreditCard size={24} className="text-forest-700 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-cane-800 mb-1">Payment Accepted</p>
                  <p className="text-cane-600 text-sm">
                    Google Pay · PhonePe · Net Banking · Cash on Delivery
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Enquiry form */}
          <div>
            <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-6">
              Send an Enquiry
            </h2>
            <EnquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
}


