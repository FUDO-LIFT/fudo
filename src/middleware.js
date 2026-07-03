import NextAuth from "next-auth";
import { edgeConfig } from "@/lib/auth/edge-config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(edgeConfig);

export default auth((req) => {
  const session = req.auth;
  const pathname = req.nextUrl.pathname;

  // Protected routes — require auth
  const protectedRoutes = ["/profile", "/profile/setup"];
  if (protectedRoutes.some((route) => pathname.startsWith(route)) && !session) {
    const url = req.nextUrl.clone();
    url.pathname = "/auth/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Admin routes — require admin role
  if (pathname.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }

    // Check admin role from session object (populated in jwt/session callbacks)
    if (session.user?.role !== "admin") {
      return NextResponse.redirect(new URL("/", req.nextUrl));
    }
  }

  // Redirect authenticated users away from auth pages
  if (pathname.startsWith("/auth") && session) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo.png|logo-light.png|icons|manifest.json|noise.svg|api/auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
