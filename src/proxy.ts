import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "insta_invest_super_secret_jwt_key_2026_prod_secure_32chars"
);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Backward compatibility redirects
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return NextResponse.redirect(new URL("/invest", request.url));
  }
  if (pathname === "/superadmin" || pathname.startsWith("/superadmin/")) {
    return NextResponse.redirect(new URL("/super-admin", request.url));
  }

  const isUserAppRoute =
    pathname.startsWith("/app") ||
    pathname.startsWith("/news") ||
    pathname.startsWith("/invest") ||
    pathname.startsWith("/profile");
  const isAdminRoute = pathname.startsWith("/admin");
  const isSuperAdminRoute = pathname.startsWith("/super-admin");

  if (!isUserAppRoute && !isAdminRoute && !isSuperAdminRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get("insta_session")?.value;

  if (!token) {
    // Allow through for demo mode exploration
    return NextResponse.next();
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const role = payload.role as string;

    if (isSuperAdminRoute && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/login?from=super-admin", request.url));
    }

    if (isAdminRoute && role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/login?from=admin", request.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/superadmin/:path*",
    "/app/:path*",
    "/admin/:path*",
    "/super-admin/:path*",
    "/news/:path*",
    "/invest/:path*",
    "/profile/:path*",
  ],
};
