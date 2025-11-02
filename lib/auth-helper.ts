import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { ADMIN_ROLES, AdminRole, isAdminRole } from "@/config/roles";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      })
    : null;

export interface SessionUser {
  account_id: string;
  user_type: string;
  email: string;
  profile: {
    id: string;
    username?: string;
    first_name: string;
    last_name: string;
    role: string;
  };
}

/**
 * Validates a session token and returns user data if valid
 */
export async function validateSession(
  sessionToken: string,
): Promise<{ success: boolean; user?: SessionUser; error?: string }> {
  if (!supabase) {
    return { success: false, error: "Database connection unavailable" };
  }

  try {
    // Call the database function to validate session
    const { data, error } = await supabase
      .schema("api")
      .rpc("validate_session", {
        p_session_token: sessionToken,
      });

    if (error || !data?.success) {
      return {
        success: false,
        error: error?.message || data?.error || "Invalid session",
      };
    }

    return { success: true, user: data.user };
  } catch (error) {
    console.error("Session validation error:", error);

    return { success: false, error: "Failed to validate session" };
  }
}

/**
 * Gets the current user from request cookies
 */
export async function getUserFromSession(
  request: NextRequest,
): Promise<{ success: boolean; user?: SessionUser; error?: string }> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session_token");

  if (!sessionToken?.value) {
    return { success: false, error: "No session found" };
  }

  return await validateSession(sessionToken.value);
}

/**
 * Middleware to require admin authentication for API routes
 */
export async function requireAdminRole(
  request: NextRequest,
  allowedRoles: readonly AdminRole[] = ADMIN_ROLES,
): Promise<{ success: boolean; user?: SessionUser; response?: NextResponse }> {
  const sessionResult = await getUserFromSession(request);

  if (!sessionResult.success || !sessionResult.user) {
    return {
      success: false,
      response: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      ),
    };
  }

  const userRole = sessionResult.user.profile?.role;

  if (!isAdminRole(userRole) || !allowedRoles.includes(userRole)) {
    return {
      success: false,
      response: NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 },
      ),
    };
  }

  return { success: true, user: sessionResult.user };
}

/**
 * Middleware to require specific admin roles
 */
export async function requireSpecificRoles(
  request: NextRequest,
  requiredRoles: readonly AdminRole[],
): Promise<{ success: boolean; user?: SessionUser; response?: NextResponse }> {
  return requireAdminRole(request, requiredRoles);
}

/**
 * Helper to check if a user has a specific role
 */
export function hasRole(user: SessionUser, role: string): boolean {
  return user.profile?.role === role;
}

/**
 * Helper to check if a user has any of the specified roles
 */
export function hasAnyRole(user: SessionUser, roles: string[]): boolean {
  return roles.includes(user.profile?.role);
}

/**
 * Helper to check if user is super admin
 */
export function isSuperAdmin(user: SessionUser): boolean {
  return user.profile?.role === "super_admin";
}

/**
 * Helper to check if user is admin or super admin
 */
export function isAdmin(user: SessionUser): boolean {
  return ["super_admin", "admin"].includes(user.profile?.role);
}

/**
 * Helper to check if user is manager or higher
 */
export function isManager(user: SessionUser): boolean {
  return ["super_admin", "admin", "manager"].includes(user.profile?.role);
}
