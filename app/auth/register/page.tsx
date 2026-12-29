import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account | South Quality Cane Furniture",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#F8F3EB] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-block">
          <h1 className="font-display text-3xl font-bold text-[#203B29]">
            South Quality
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase text-[#B88753]">
            Cane Furniture
          </p>
        </Link>
        <h2 className="mt-6 font-display text-2xl font-semibold text-[#25251F]">
          Create your account
        </h2>
        <p className="mt-1 text-sm text-[#77736B]">
          Register to track orders and checkout faster
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-[0_4px_24px_rgba(32,59,41,0.08)] rounded-2xl border border-[#E5D9C9] sm:px-10">
          <RegisterForm />
          <div className="mt-6 text-center">
            <p className="text-sm text-[#77736B]">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-[#203B29] hover:text-[#B88753] transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
