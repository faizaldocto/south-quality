"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Upload, ShieldCheck, Smartphone } from "lucide-react";

interface CheckoutItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  imageUrl: string | null;
}

interface PaymentOption {
  method: string;
  displayName: string;
}

interface CheckoutFormProps {
  items: CheckoutItem[];
  subtotal: number;
  shippingCharge: number;
  paymentOptions: PaymentOption[];
  gatewayEnabled: boolean;
  defaultUser?: {
    name?: string | null;
    email?: string | null;
    phone?: string | null;
  };
}

export function CheckoutForm({
  items,
  subtotal,
  shippingCharge,
  paymentOptions,
  gatewayEnabled,
  defaultUser,
}: CheckoutFormProps) {
  const total = subtotal + shippingCharge;

  const [fullName, setFullName] = useState(defaultUser?.name ?? "");
  const [phone, setPhone] = useState(defaultUser?.phone ?? "");
  const [email, setEmail] = useState(defaultUser?.email ?? "");
  const [addressLine1, setAddressLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Tamil Nadu");
  const [pincode, setPincode] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const [paymentMethod, setPaymentMethod] = useState(
    paymentOptions[0]?.method ?? "GOOGLE_PAY"
  );
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<{ orderNumber: string; total: number } | null>(null);

  const isCod = paymentMethod === "CASH_ON_DELIVERY";
  const requiresScreenshot = !gatewayEnabled && !isCod;

  async function handleProofUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/payments/upload-proof", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setProofUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload screenshot");
    } finally {
      setUploading(false);
    }
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (requiresScreenshot && !proofUrl) {
      setError("Please complete the payment and attach your payment screenshot.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          addressLine1,
          city,
          state,
          pincode,
          customerNote,
          paymentMethod,
          proofUrl,
          referenceNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order failed");
      setOrderResult({ orderNumber: data.orderNumber, total: data.total });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderResult) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-cane-100 p-8 text-center shadow-sm space-y-4">
        <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
          <CheckCircle2 size={34} />
        </div>
        <h2 className="font-playfair text-2xl font-bold text-forest-800">
          Order Placed Successfully!
        </h2>
        <p className="text-sm text-cane-600">
          Thank you for shopping with South Quality Cane Furniture. Your order number is:
        </p>
        <div className="inline-block px-5 py-2 rounded-xl bg-[#EFE3D3] font-mono text-lg font-bold text-forest-800">
          {orderResult.orderNumber}
        </div>
        <p className="text-sm text-cane-600">
          Total Amount: <strong>₹{orderResult.total.toLocaleString("en-IN")}</strong>
        </p>
        {proofUrl && (
          <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg p-3">
            Your payment screenshot has been attached. Our team will verify it and update your order status shortly.
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
          <Link
            href={`/track-order?order=${encodeURIComponent(orderResult.orderNumber)}`}
            className="px-5 py-2.5 rounded-xl bg-forest-700 text-white text-sm font-semibold hover:bg-forest-800"
          >
            Track Order
          </Link>
          <Link
            href="/products"
            className="px-5 py-2.5 rounded-xl border border-cane-200 text-cane-800 text-sm font-semibold hover:bg-ivory-100"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Shipping + Payment */}
      <div className="lg:col-span-7 space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Shipping Details */}
        <section className="bg-white rounded-2xl border border-cane-100 p-6 shadow-xs space-y-4">
          <h2 className="font-playfair text-xl font-semibold text-forest-800">
            Delivery Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-cane-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cane-700 mb-1">Phone / WhatsApp *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-cane-700 mb-1">Email (for order updates)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-cane-700 mb-1">Street Address *</label>
              <input
                type="text"
                required
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                placeholder="House / Flat No., Street, Landmark"
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cane-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cane-700 mb-1">State *</label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cane-700 mb-1">Pincode *</label>
              <input
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cane-700 mb-1">Order Note (optional)</label>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Delivery instructions..."
                className="w-full border border-cane-200 rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Payment Method */}
        <section className="bg-white rounded-2xl border border-cane-100 p-6 shadow-xs space-y-4">
          <h2 className="font-playfair text-xl font-semibold text-forest-800">
            Payment Method
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paymentOptions.map((opt) => (
              <label
                key={opt.method}
                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-colors ${
                  paymentMethod === opt.method
                    ? "border-forest-700 bg-forest-50/50"
                    : "border-cane-100 hover:border-cane-200"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={opt.method}
                  checked={paymentMethod === opt.method}
                  onChange={() => setPaymentMethod(opt.method)}
                  className="accent-forest-700"
                />
                <span className="text-sm font-medium text-cane-900">{opt.displayName}</span>
              </label>
            ))}
          </div>

          {/* Manual Payment + Screenshot Upload when gateway is not enabled */}
          {requiresScreenshot && (
            <div className="mt-4 p-4 rounded-xl bg-[#FAF6F0] border border-[#D9B78D] space-y-4">
              <div className="flex items-start gap-3">
                <Smartphone size={20} className="text-forest-700 mt-0.5 shrink-0" />
                <div className="text-sm text-cane-800 space-y-1">
                  <p className="font-semibold text-forest-800">
                    Pay ₹{total.toLocaleString("en-IN")} via {paymentOptions.find((p) => p.method === paymentMethod)?.displayName}
                  </p>
                  <p className="text-xs text-cane-600">
                    Send payment to GPay / PhonePe / UPI number:{" "}
                    <strong className="text-forest-800">+91 97511 41124</strong> (South Quality Cane Furniture), then attach your payment screenshot below.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-cane-700 mb-1">
                    Attach Payment Screenshot *
                  </label>
                  <label className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg border border-dashed border-forest-600 bg-white hover:bg-ivory-100 text-xs font-semibold text-forest-800 cursor-pointer">
                    <Upload size={15} />
                    {uploading
                      ? "Uploading..."
                      : proofUrl
                        ? "Change Screenshot"
                        : "Upload Payment Screenshot"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-medium text-cane-700 mb-1">
                    UTR / Transaction ID (optional)
                  </label>
                  <input
                    type="text"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    placeholder="e.g. 412345678901"
                    className="w-full border border-cane-200 rounded-lg px-3 py-2 text-sm bg-white"
                  />
                </div>
              </div>

              {proofUrl && (
                <div className="flex items-center gap-3 p-2.5 bg-white rounded-lg border border-green-200">
                  <img
                    src={proofUrl}
                    alt="Payment screenshot preview"
                    className="w-14 h-14 object-cover rounded border border-cane-100"
                  />
                  <div className="text-xs text-green-700 font-medium">
                    Screenshot uploaded and attached to your order.
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Right: Order Summary */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-cane-100 p-6 shadow-sm space-y-4">
        <h2 className="font-playfair text-xl font-semibold text-forest-800">
          Order Summary
        </h2>

        <div className="divide-y divide-cane-100 max-h-72 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium text-cane-900 truncate">{item.name}</p>
                <p className="text-xs text-cane-500">Qty: {item.quantity}</p>
              </div>
              <span className="font-semibold text-cane-900 shrink-0">
                ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 pt-3 border-t border-cane-100 text-sm">
          <div className="flex justify-between text-cane-600">
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-cane-600">
            <span>Shipping</span>
            <span>{shippingCharge === 0 ? "Free" : `₹${shippingCharge.toLocaleString("en-IN")}`}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-forest-800 pt-2 border-t border-cane-100">
            <span>Total</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full py-3.5 px-6 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          {submitting ? "Placing Order..." : `Place Order (₹${total.toLocaleString("en-IN")})`}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-xs text-cane-500">
          <ShieldCheck size={14} className="text-forest-600" />
          Handcrafted &amp; dispatched directly from Tamil Nadu
        </div>
      </div>
    </form>
  );
}
