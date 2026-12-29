"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { Loader2 } from "lucide-react";

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState<string | undefined>("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [interest, setInterest] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const phoneIsValid = !phone || isValidPhoneNumber(phone);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!phone || !isValidPhoneNumber(phone)) {
      setError("Please enter a valid mobile number for the selected country.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          city,
          state,
          pincode,
          interest,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }

      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push("/auth/login");
      } else {
        router.push("/account");
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-[#25251F] mb-1.5">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Ravi Kumar"
          className="w-full px-4 py-2.5 border border-[#E5D9C9] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#203B29]/20 focus:border-[#203B29] bg-[#F8F3EB]"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-[#25251F] mb-1.5">
          Email Address <span className="text-red-500">*</span>
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@example.com"
          className="w-full px-4 py-2.5 border border-[#E5D9C9] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#203B29]/20 focus:border-[#203B29] bg-[#F8F3EB]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#25251F] mb-1.5">
          Mobile Number <span className="text-red-500">*</span>
        </label>
        <div className="px-3 py-2 border border-[#E5D9C9] rounded-lg bg-[#F8F3EB] focus-within:ring-2 focus-within:ring-[#203B29]/20 focus-within:border-[#203B29]">
          <PhoneInput
            international
            defaultCountry="IN"
            value={phone}
            onChange={setPhone}
            placeholder="Enter mobile number"
            className="text-sm [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:w-full"
          />
        </div>
        {!phoneIsValid && (
          <p className="text-xs text-red-600 mt-1">
            Invalid phone number for selected country.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-[#25251F] mb-1.5">
          Password (min. 6 characters) <span className="text-red-500">*</span>
        </label>
        <input
          id="password"
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="Create a password"
          className="w-full px-4 py-2.5 border border-[#E5D9C9] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#203B29]/20 focus:border-[#203B29] bg-[#F8F3EB]"
        />
      </div>

      {/* Optional Details */}
      <div className="pt-2 border-t border-[#EFE3D3] space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#77736B]">
          Optional Details (For Faster Delivery &amp; Recommendations)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City (e.g. Chennai)"
            className="w-full px-3.5 py-2 border border-[#E5D9C9] rounded-lg text-sm bg-[#F8F3EB]"
          />
          <input
            type="text"
            value={state}
            onChange={(e) => setState(e.target.value)}
            placeholder="State (e.g. Tamil Nadu)"
            className="w-full px-3.5 py-2 border border-[#E5D9C9] rounded-lg text-sm bg-[#F8F3EB]"
          />
          <input
            type="text"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="Pincode (e.g. 600001)"
            className="w-full px-3.5 py-2 border border-[#E5D9C9] rounded-lg text-sm bg-[#F8F3EB]"
          />
          <select
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className="w-full px-3.5 py-2 border border-[#E5D9C9] rounded-lg text-sm bg-[#F8F3EB] text-[#25251F]"
          >
            <option value="">Interested In (Optional)</option>
            <option value="swings">Swings &amp; Jhulas</option>
            <option value="sofa-sets">Cane Sofa Sets</option>
            <option value="easy-chairs">Easy Chairs</option>
            <option value="baby-cradles">Baby Cradles</option>
            <option value="custom">Custom Furniture</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-lg bg-[#203B29] hover:bg-[#1A3022] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Creating Account...
          </>
        ) : (
          "Create Account"
        )}
      </button>
    </form>
  );
}
