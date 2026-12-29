"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

export function EnquiryForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lines = [
      "Hi, I have an enquiry about South Quality Cane Furniture:",
      name && `Name: ${name}`,
      phone && `Phone: ${phone}`,
      city && `City: ${city}`,
      message && `Message: ${message}`,
    ].filter(Boolean);
    const url = `https://wa.me/919751141124?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 bg-white border border-cane-100 rounded-2xl p-6 shadow-sm"
    >
      <p className="text-sm text-cane-500">
        Fill in the details below and we&apos;ll send your message via WhatsApp.
      </p>

      <div>
        <label className="block text-sm font-medium text-cane-700 mb-1">
          Your Name
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ravi Kumar"
          className="w-full border border-cane-200 rounded-lg px-4 py-2.5 text-sm text-cane-800 focus:outline-none focus:ring-2 focus:ring-forest-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-cane-700 mb-1">
          Phone / WhatsApp
        </label>
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98765 43210"
          className="w-full border border-cane-200 rounded-lg px-4 py-2.5 text-sm text-cane-800 focus:outline-none focus:ring-2 focus:ring-forest-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-cane-700 mb-1">
          Your City
        </label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Chennai, Bangalore, Hyderabad…"
          className="w-full border border-cane-200 rounded-lg px-4 py-2.5 text-sm text-cane-800 focus:outline-none focus:ring-2 focus:ring-forest-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-cane-700 mb-1">
          Message
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you're looking for — product type, size, budget, delivery city…"
          className="w-full border border-cane-200 rounded-lg px-4 py-2.5 text-sm text-cane-800 focus:outline-none focus:ring-2 focus:ring-forest-500 resize-none"
        />
      </div>

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors cursor-pointer"
      >
        <MessageCircle size={18} />
        Send via WhatsApp
      </button>

      <p className="text-xs text-cane-400 text-center">
        This will open WhatsApp with a pre-filled message.
      </p>
    </form>
  );
}
