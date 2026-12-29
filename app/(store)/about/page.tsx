import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, Sprout, HandHeart, Home, MapPin, MessageCircle, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | South Quality Cane Furniture",
  description:
    "Learn about South Quality Cane Furniture — handmade cane and bamboo furniture crafted with 25+ years of expertise in Tamil Nadu, India.",
};

export default function AboutPage() {
  return (
    <div className="bg-ivory-50">
      {/* Hero */}
      <div className="bg-forest-900 text-ivory-100 py-16">
        <div className="container-site text-center">
          <p className="text-cane-300 font-medium uppercase tracking-widest text-sm mb-3">
            Our Story
          </p>
          <h1 className="font-playfair text-4xl md:text-5xl font-bold mb-4">
            About South Quality Cane Furniture
          </h1>
          <p className="text-ivory-300 max-w-2xl mx-auto text-lg">
            Handcrafting natural cane and bamboo furniture for over two decades,
            rooted in the traditions of Tamil Nadu.
          </p>
        </div>
      </div>

      {/* Story section */}
      <section className="container-site py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-playfair text-3xl font-semibold text-cane-900 mb-4">
              Crafted with Purpose,<br />Built to Last
            </h2>
            <div className="space-y-4 text-cane-700 leading-relaxed">
              <p>
                South Quality Cane Furniture is a family-run workshop located on
                NH 32, Thulasenthira Puram, near the historic towns of Sirkazhi
                and Mayiladuthurai in Tamil Nadu. We specialise in handmade
                furniture crafted from sustainably sourced cane and bamboo.
              </p>
              <p>
                Every piece that leaves our workshop is shaped by skilled
                artisans who have inherited their craft across generations.
                Unlike mass-produced furniture, each item is uniquely made —
                carrying the character of natural materials and the warmth of
                human hands.
              </p>
              <p>
                Our furniture is designed to serve homes, verandahs, gardens,
                and offices across South India and beyond. We ship to Tamil
                Nadu, Puducherry, Kerala, Karnataka, Andhra Pradesh, Telangana,
                and Maharashtra.
              </p>
            </div>
          </div>
          <div className="bg-cane-100 rounded-2xl aspect-[4/3] flex items-center justify-center">
            <div className="text-center p-8">
              <div className="flex justify-center mb-4 text-forest-700">
                <Leaf size={56} strokeWidth={1.5} />
              </div>
              <p className="font-playfair text-xl font-semibold text-cane-800">
                Natural. Handcrafted. Lasting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-forest-800 text-white py-14">
        <div className="container-site">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "25+", label: "Years of Craft" },
              { value: "1,000+", label: "Pieces Sold" },
              { value: "4.6★", label: "Customer Rating" },
              { value: "7", label: "States Delivered" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-playfair text-4xl font-bold text-cane-200 mb-1">
                  {stat.value}
                </div>
                <div className="text-ivory-300 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="container-site py-16">
        <h2 className="font-playfair text-3xl font-semibold text-cane-900 text-center mb-10">
          What We Stand For
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Sprout,
              title: "Sustainable Materials",
              desc: "We use natural cane and bamboo — fast-growing, renewable resources that leave a lighter footprint on the planet.",
            },
            {
              icon: HandHeart,
              title: "Handmade with Skill",
              desc: "Every joint, weave, and finish is done by hand. No shortcuts, no shortcuts — just craftsmanship passed down through generations.",
            },
            {
              icon: Home,
              title: "Built for Real Homes",
              desc: "Our furniture is functional, comfortable, and designed to age gracefully — made to live with, not just look at.",
            },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-cane-100 text-center"
              >
                <div className="flex justify-center mb-3 text-forest-700">
                  <Icon size={32} strokeWidth={1.6} />
                </div>
                <h3 className="font-playfair text-xl font-semibold text-cane-900 mb-2">
                  {v.title}
                </h3>
                <p className="text-cane-600 text-sm leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Location */}
      <section className="bg-ivory-100 py-14">
        <div className="container-site">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-playfair text-2xl font-semibold text-cane-900 mb-4">
                Visit Our Workshop
              </h2>
              <div className="space-y-3 text-cane-700">
                <div className="flex gap-3">
                  <MapPin size={20} className="text-forest-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-cane-800">Address</p>
                    <p>NH 32, Thulasenthira Puram</p>
                    <p>Near Sirkazhi / Mayiladuthurai</p>
                    <p>Tamil Nadu, India</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MessageCircle size={20} className="text-green-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-cane-800">WhatsApp</p>
                    <a
                      href="https://wa.me/919751141124"
                      className="text-forest-700 hover:text-forest-900 font-medium transition-colors"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      +91 97511 41124
                    </a>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Truck size={20} className="text-forest-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-cane-800">Shipping</p>
                    <p>Via ST Courier · Approx. 4 days to Chennai</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href="/products"
                className="block text-center bg-forest-700 text-white py-3 px-6 rounded-xl font-semibold hover:bg-forest-800 transition-colors"
              >
                Browse Our Products
              </Link>
              <a
                href="https://wa.me/919751141124?text=Hi!%20I%20would%20like%20to%20know%20more%20about%20your%20furniture."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border-2 border-green-500 text-green-700 py-3 px-6 rounded-xl font-semibold hover:bg-green-50 transition-colors"
              >
                <MessageCircle size={18} />
                Chat on WhatsApp
              </a>
              <Link
                href="/contact"
                className="block text-center border border-cane-200 text-cane-700 py-3 px-6 rounded-xl font-semibold hover:bg-ivory-200 transition-colors"
              >
                Send an Enquiry
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
