import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const { auth } = NextAuth(authConfig);

const ADMIN_ROLES = ["SUPER_ADMIN", "OWNER", "MANAGER", "ORDER_STAFF", "CONTENT_MANAGER", "SUPPORT_STAFF"];

export default auth(async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = (request as any).auth;

  // Admin routes — require authentication + admin role
  if (pathname.startsWith("/admin")) {
    if (!session?.user) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!ADMIN_ROLES.includes(session.user.role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // Protected account routes
  if (pathname.startsWith("/account")) {
    if (!session?.user) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Block admin access from API routes for non-admins
  if (pathname.startsWith("/api/admin")) {
    if (!session?.user || !ADMIN_ROLES.includes(session.user.role)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/account/:path*",
    "/api/admin/:path*",
    "/((?!api/auth|_next/static|_next/image|favicon.ico|images|icons).*)",
  ],
};
