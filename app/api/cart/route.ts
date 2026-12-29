import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CART_COOKIE_NAME, getCartContext } from "@/lib/cart";

export async function GET() {
  const { cart } = await getCartContext();
  const items = (cart?.items ?? []).map((item) => {
    const unitPrice = item.product.salePrice
      ? Number(item.product.salePrice)
      : Number(item.product.regularPrice);
    return {
      id: item.id,
      productId: item.productId,
      name: item.product.name,
      slug: item.product.slug,
      sku: item.product.sku,
      imageUrl: item.product.images[0]?.url ?? null,
      quantity: item.quantity,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return NextResponse.json({ items, subtotal, count });
}

export async function POST(request: Request) {
  const session = await auth();
  const cookieStore = await cookies();
  let sessionId = cookieStore.get(CART_COOKIE_NAME)?.value;
  const userId = session?.user?.id;

  const body = await request.json();
  const productId = String(body.productId || "");
  const variantId = body.variantId ? String(body.variantId) : null;
  const quantity = Math.max(1, Math.min(20, Number(body.quantity || 1)));

  if (!productId) {
    return NextResponse.json({ error: "productId is required" }, { status: 400 });
  }

  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true, regularPrice: true, salePrice: true, status: true },
  });

  if (!product || product.status === "OUT_OF_STOCK") {
    return NextResponse.json({ error: "Product unavailable" }, { status: 400 });
  }

  let newCookieNeeded = false;
  if (!userId && !sessionId) {
    sessionId = crypto.randomUUID();
    newCookieNeeded = true;
  }

  let cart = await db.cart.findFirst({
    where: userId ? { userId } : { sessionId },
  });

  if (!cart) {
    cart = await db.cart.create({
      data: {
        userId: userId ?? null,
        sessionId: userId ? null : sessionId,
      },
    });
  }

  const existingItem = await db.cartItem.findFirst({
    where: { cartId: cart.id, productId, variantId },
  });

  const priceSnapshot = product.salePrice ?? product.regularPrice;

  if (existingItem) {
    await db.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity, priceSnapshot },
    });
  } else {
    await db.cartItem.create({
      data: {
        cartId: cart.id,
        userId: userId ?? null,
        productId,
        variantId,
        quantity,
        priceSnapshot,
      },
    });
  }

  const totalItems = await db.cartItem.aggregate({
    where: { cartId: cart.id },
    _sum: { quantity: true },
  });

  const res = NextResponse.json({
    ok: true,
    count: totalItems._sum.quantity ?? quantity,
  });

  if (newCookieNeeded && sessionId) {
    res.cookies.set(CART_COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return res;
}

export async function PATCH(request: Request) {
  const { cart } = await getCartContext();
  if (!cart) return NextResponse.json({ error: "Cart not found" }, { status: 404 });

  const body = await request.json();
  const itemId = String(body.itemId || "");
  const quantity = Number(body.quantity || 0);

  if (!itemId) return NextResponse.json({ error: "itemId required" }, { status: 400 });

  if (quantity <= 0) {
    await db.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  } else {
    await db.cartItem.updateMany({
      where: { id: itemId, cartId: cart.id },
      data: { quantity: Math.min(20, Math.floor(quantity)) },
    });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { cart } = await getCartContext();
  if (!cart) return NextResponse.json({ error: "Cart not found" }, { status: 404 });

  const { searchParams } = new URL(request.url);
  const itemId = searchParams.get("itemId");
  if (!itemId) return NextResponse.json({ error: "itemId required" }, { status: 400 });

  await db.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  return NextResponse.json({ ok: true });
}
