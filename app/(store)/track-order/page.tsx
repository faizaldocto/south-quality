import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/store/TrackOrderForm";
import { Package, Truck, MapPin, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Track your South Quality Cane Furniture order status and shipment.",
};

export default function TrackOrderPage() {
  return (
    <div className="bg-[#F8F3EB] min-h-screen">
      <div className="bg-[#203B29] text-[#EFE3D3] py-14 md:py-20">
        <div className="container-content text-center">
          <Truck size={40} className="text-[#B88753] mx-auto mb-4" />
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#F8F3EB] mb-3">
            Track Your Order
          </h1>
          <p className="text-[#C2D3C7] max-w-md mx-auto">
            Enter your order number or tracking ID to see the latest status of your delivery.
          </p>
        </div>
      </div>

      <div className="container-content py-12">
        <div className="max-w-2xl mx-auto">
          {/* Track form */}
          <div className="bg-white rounded-2xl border border-[#E5D9C9] p-6 md:p-8 shadow-card mb-8">
            <TrackOrderForm />
          </div>

          {/* How it works */}
          <div className="bg-[#EFE3D3] rounded-xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#203B29] mb-4">
              How Order Tracking Works
            </h2>
            <div className="space-y-4">
              {[
                {
                  icon: Package,
                  title: "Order Confirmed",
                  desc: "Your order is confirmed and being prepared for manufacturing or dispatch.",
                },
                {
                  icon: Clock,
                  title: "In Progress",
                  desc: "Your handcrafted furniture is being carefully prepared for shipping.",
                },
                {
                  icon: Truck,
                  title: "Dispatched",
                  desc: "Your order has been shipped via ST Courier or partner services.",
                },
                {
                  icon: MapPin,
                  title: "Delivered",
                  desc: "Your furniture has arrived safely at your doorstep.",
                },
              ].map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={i} className="flex gap-4">
                    <div className="w-9 h-9 rounded-full bg-[#203B29] flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-[#F8F3EB]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#203B29]">{step.title}</p>
                      <p className="text-xs text-[#77736B]">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 p-4 bg-white rounded-lg">
              <p className="text-xs text-[#77736B] leading-relaxed">
                <strong className="text-[#203B29]">Need help?</strong>{" "}
                Contact us on{" "}
                <a
                  href="https://wa.me/919751141124?text=Hello%2C%20I%20need%20help%20tracking%20my%20order."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#25D366] font-medium hover:underline"
                >
                  WhatsApp: +91 97511 41124
                </a>{" "}
                with your order number for immediate assistance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
