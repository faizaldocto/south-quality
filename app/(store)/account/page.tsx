import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { SignOutButton } from "@/components/store/SignOutButton";
import { Package, ShoppingBag, ShieldCheck, ExternalLink } from "lucide-react";

export const metadata: Metadata = {
  title: "My Account | South Quality Cane Furniture",
};

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login?callbackUrl=/account");
  }

  const [user, orders] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, phone: true, role: true, createdAt: true },
    }),
    db.order.findMany({
      where: { userId: session.user.id },
      include: {
        items: { select: { productName: true, quantity: true, total: true } },
        payments: { select: { method: true, status: true, metadata: true }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  const isAdmin = ["SUPER_ADMIN", "OWNER", "MANAGER", "ORDER_STAFF", "CONTENT_MANAGER", "SUPPORT_STAFF"].includes(
    session.user.role
  );

  return (
    <div className="bg-ivory-50 min-h-screen py-8 md:py-12">
      <div className="container-site max-w-5xl space-y-8">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-cane-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div>
            <h1 className="font-playfair text-2xl sm:text-3xl font-bold text-forest-800">
              {user?.name || "My Account"}
            </h1>
            <p className="text-sm text-cane-600 mt-1">
              {user?.email} {user?.phone ? `· ${user.phone}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-xs font-semibold"
              >
                <ShieldCheck size={14} />
                Admin Panel
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>

        {/* Orders */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-playfair text-xl font-semibold text-forest-800 flex items-center gap-2">
              <Package size={20} />
              My Orders ({orders.length})
            </h2>
            <Link
              href="/products"
              className="text-sm font-medium text-forest-700 hover:underline"
            >
              Browse Products →
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-cane-100 p-10 text-center space-y-3">
              <ShoppingBag size={32} className="text-cane-300 mx-auto" />
              <p className="text-sm text-cane-600">You haven&apos;t placed any orders yet.</p>
              <Link
                href="/products"
                className="inline-block bg-forest-700 hover:bg-forest-800 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const paymentMeta = order.payments[0]?.metadata as { proofUrl?: string } | null;
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-xl border border-cane-100 p-5 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cane-100 pb-3">
                      <div>
                        <span className="font-mono font-bold text-forest-800">
                          {order.orderNumber}
                        </span>
                        <span className="text-xs text-cane-500 ml-3">
                          {new Date(order.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EFE3D3] text-forest-800 font-semibold">
                          {order.status.replaceAll("_", " ")}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-ivory-100 text-cane-700 font-medium">
                          {order.paymentStatus.replaceAll("_", " ")}
                        </span>
                      </div>
                    </div>

                    <div className="text-sm text-cane-700 space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.productName} × {item.quantity}
                          </span>
                          <span className="font-medium">
                            ₹{Number(item.total).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-cane-100 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-bold text-forest-800">
                        Total: ₹{Number(order.total).toLocaleString("en-IN")}
                      </span>
                      <div className="flex items-center gap-3">
                        {paymentMeta?.proofUrl && (
                          <a
                            href={paymentMeta.proofUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline"
                          >
                            Payment Screenshot <ExternalLink size={12} />
                          </a>
                        )}
                        <Link
                          href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
                          className="text-xs font-semibold text-forest-700 hover:underline"
                        >
                          Track Order →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
