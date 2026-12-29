import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCartContext } from "@/lib/cart";
import { sendEmail } from "@/lib/notifications/mailer";
import type { PaymentMethod } from "@prisma/client";

export async function POST(request: Request) {
  const { cart, userId } = await getCartContext();
  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  }

  const body = await request.json();
  const fullName = String(body.fullName || "").trim();
  const phone = String(body.phone || "").trim();
  const email = String(body.email || "").trim();
  const addressLine1 = String(body.addressLine1 || "").trim();
  const city = String(body.city || "").trim();
  const state = String(body.state || "").trim();
  const pincode = String(body.pincode || "").trim();
  const paymentMethod = String(body.paymentMethod || "GOOGLE_PAY") as PaymentMethod;
  const proofUrl = body.proofUrl ? String(body.proofUrl) : null;
  const referenceNumber = body.referenceNumber ? String(body.referenceNumber).trim() : null;
  const customerNote = body.customerNote ? String(body.customerNote).trim() : null;

  if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
    return NextResponse.json(
      { error: "Please fill in all required shipping address fields" },
      { status: 400 }
    );
  }

  const razorpaySetting = await db.paymentSetting.findUnique({
    where: { method: "RAZORPAY" },
  });
  const gatewayEnabled = Boolean(razorpaySetting?.isEnabled);

  const isCod = paymentMethod === "CASH_ON_DELIVERY";
  if (!gatewayEnabled && !isCod && !proofUrl) {
    return NextResponse.json(
      { error: "Please attach your payment screenshot before placing the order." },
      { status: 400 }
    );
  }

  const subtotal = cart.items.reduce((sum, item) => {
    const unit = item.product.salePrice
      ? Number(item.product.salePrice)
      : Number(item.product.regularPrice);
    return sum + unit * item.quantity;
  }, 0);

  // Calculate shipping from active DeliveryZone
  const zone = await db.deliveryZone.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  let shippingCharge = zone ? Number(zone.baseCharge) : 0;
  if (zone?.freeShippingAbove && subtotal >= Number(zone.freeShippingAbove)) {
    shippingCharge = 0;
  }

  const total = subtotal + shippingCharge;
  const orderNumber = `SQ-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const shippingSnapshot = {
    fullName,
    phone,
    email,
    addressLine1,
    city,
    state,
    pincode,
  };

  const order = await db.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: userId ?? null,
        guestEmail: userId ? null : email || null,
        guestPhone: phone,
        shippingAddressSnapshot: shippingSnapshot,
        subtotal,
        shippingCharge,
        total,
        status: proofUrl ? "CONFIRMED" : "PENDING",
        paymentStatus: proofUrl ? "AWAITING_PAYMENT" : "PENDING",
        paymentMethod,
        customerNote,
        items: {
          create: cart.items.map((item) => {
            const unitPrice = item.product.salePrice
              ? Number(item.product.salePrice)
              : Number(item.product.regularPrice);
            return {
              productId: item.productId,
              variantId: item.variantId,
              productName: item.product.name,
              productSku: item.product.sku,
              imageUrl: item.product.images[0]?.url ?? null,
              quantity: item.quantity,
              unitPrice,
              total: unitPrice * item.quantity,
            };
          }),
        },
        payments: {
          create: {
            method: paymentMethod,
            status: proofUrl ? "AWAITING_PAYMENT" : "PENDING",
            amount: total,
            referenceNumber,
            metadata: proofUrl ? { proofUrl, referenceNumber } : undefined,
          },
        },
      },
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return created;
  });

  if (email) {
    await sendEmail({
      to: email,
      subject: `Order Received — ${order.orderNumber} | South Quality Cane Furniture`,
      html: `
        <h2>Thank you for your order, ${fullName}!</h2>
        <p>Your order <strong>${order.orderNumber}</strong> for <strong>₹${total.toLocaleString("en-IN")}</strong> has been received.</p>
        <p>Payment Method: <strong>${paymentMethod.replaceAll("_", " ")}</strong></p>
        ${proofUrl ? "<p>We have received your payment screenshot and will verify it shortly.</p>" : ""}
        <p>You can track your order anytime on our website or message us on WhatsApp at +91 97511 41124.</p>
      `,
    });
  }

  return NextResponse.json({
    ok: true,
    orderNumber: order.orderNumber,
    total,
  });
}
