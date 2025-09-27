import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { isAdminRole } from "@/config/roles";

export async function middleware(request: NextRequest) {
  // Get session token cookie
  const sessionToken = request.cookies.get("session_token");
  const refreshToken = request.cookies.get("refresh_token");

  // Check if authenticated
  const isAuthenticated = !!(sessionToken?.value || refreshToken?.value);
  const pathname = request.nextUrl.pathname;

  // Public routes that don't require authentication
  const publicRoutes = [
    "/auth/login",
    "/auth/signup",
    "/auth/signup/success",
    "/auth/forgot-password",
  ];
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route),
  );

  // Handle API routes
  if (pathname.startsWith("/api/")) {
    // Public API routes that don't require authentication
    const publicApiRoutes = [
      "/api/auth/login",
      "/api/auth/signup",
      "/api/auth/check-email",
    ];
    const isPublicApiRoute = publicApiRoutes.some((route) =>
      pathname.startsWith(route),
    );

    // If it's a protected API route and user is not authenticated
    if (!isPublicApiRoute && !isAuthenticated) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    // If it's a protected admin API route, check role
    if (!isPublicApiRoute && isAuthenticated) {
      const role = request.cookies.get("user_role")?.value ?? null;

      if (!isAdminRole(role)) {
        return NextResponse.json(
          { error: "Access denied. Admin accounts only." },
          { status: 403 },
        );
      }
    }

    return NextResponse.next();
  }

  // Redirect to login if accessing protected routes without authentication
  if (!isAuthenticated && !isPublicRoute) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  // Redirect to appropriate dashboard if accessing auth pages while authenticated
  if (isAuthenticated && isPublicRoute) {
    const rawRole = request.cookies.get("user_role")?.value;
    const role = isAdminRole(rawRole) ? rawRole : "employee";

    if (["super_admin", "admin", "manager"].includes(role)) {
      return NextResponse.redirect(new URL("/", request.url));
    } else {
      return NextResponse.redirect(new URL("/employee/dashboard", request.url));
    }
  }

  // Check role-based access for admin routes
  if (isAuthenticated && pathname.startsWith("/admin")) {
    const rawRole = request.cookies.get("user_role")?.value;
    const role = isAdminRole(rawRole) ? rawRole : "employee";

    if (!["super_admin", "admin", "manager"].includes(role)) {
      return NextResponse.redirect(new URL("/employee/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_next/data|_next/internal|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
