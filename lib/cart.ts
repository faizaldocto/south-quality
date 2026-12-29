import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const CART_COOKIE_NAME = "sq_cart_sid";

export async function getCartContext() {
  const session = await auth();
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CART_COOKIE_NAME)?.value;

  const userId = session?.user?.id;
  if (!userId && !sessionId) {
    return { cart: null, userId: undefined, sessionId: undefined };
  }

  const cart = await db.cart.findFirst({
    where: userId ? { userId } : { sessionId },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              sku: true,
              regularPrice: true,
              salePrice: true,
              status: true,
              images: { where: { isMain: true }, take: 1 },
            },
          },
        },
        orderBy: { addedAt: "asc" },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return { cart, userId, sessionId };
}
