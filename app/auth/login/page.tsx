import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="min-h-screen bg-[#F8F3EB] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="font-display text-2xl font-bold text-[#203B29]">
              South Quality
            </h1>
            <p className="text-xs text-[#77736B] tracking-[0.15em] uppercase mt-0.5">
              Cane Furniture
            </p>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-[#E5D9C9] p-8 shadow-card">
          <h2 className="font-display text-xl font-semibold text-[#203B29] mb-1">
            Sign in to your account
          </h2>
          <p className="text-sm text-[#77736B] mb-6">
            Admin and customer access
          </p>

          {params.error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {params.error === "CredentialsSignin"
                ? "Invalid email or password. Please try again."
                : "An error occurred. Please try again."}
            </div>
          )}

          <LoginForm callbackUrl={params.callbackUrl} />

          <div className="mt-6 text-center">
            <p className="text-sm text-[#77736B]">
              Don&apos;t have an account?{" "}
              <Link
                href="/auth/register"
                className="text-[#203B29] font-medium hover:text-[#B88753] transition-colors"
              >
                Sign up
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <Link
              href="/"
              className="text-xs text-[#77736B] hover:text-[#203B29] transition-colors"
            >
              ← Back to store
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
