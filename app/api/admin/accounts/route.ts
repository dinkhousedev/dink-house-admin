import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { ADMIN_ROLES, DEFAULT_ADMIN_ROLE, isAdminRole } from "@/config/roles";
import { requireAdminRole } from "@/lib/auth-helper";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      })
    : null;

// GET /api/admin/accounts - List all admin accounts
export async function GET(request: NextRequest) {
  try {
    // Check authentication and authorization - only super_admin and admin can view accounts
    const authResult = await requireAdminRole(request, [
      "super_admin",
      "admin",
    ]);

    if (!authResult.success) {
      return authResult.response!;
    }

    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection unavailable" },
        { status: 500 },
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const role = searchParams.get("role");
    const status = searchParams.get("status");
    const department = searchParams.get("department");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    const { data, error } = await supabase
      .schema("api")
      .rpc("list_admin_accounts", {
        p_search: search,
        p_role: role,
        p_status: status,
        p_department: department,
        p_limit: limit,
        p_offset: offset,
      });

    if (error) {
      console.error("Error fetching accounts:", error);

      return NextResponse.json(
        { error: "Failed to fetch accounts" },
        { status: 500 },
      );
    }

    return NextResponse.json(data || { success: false, data: [] });
  } catch (error) {
    console.error("API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST /api/admin/accounts - Create new admin account
export async function POST(request: NextRequest) {
  try {
    // Check authentication and authorization - only super_admin and admin can create accounts
    const authResult = await requireAdminRole(request, [
      "super_admin",
      "admin",
    ]);

    if (!authResult.success) {
      return authResult.response!;
    }

    if (!supabase) {
      return NextResponse.json(
        { error: "Database connection unavailable" },
        { status: 500 },
      );
    }

    const body = await request.json();
    const {
      email,
      username,
      password,
      firstName,
      lastName,
      role,
      department,
      phone,
    } = body;

    // Validation
    if (!email || !username || !password || !firstName || !lastName) {
      return NextResponse.json(
        {
          error:
            "Email, username, password, first name, and last name are required",
        },
        { status: 400 },
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 },
      );
    }

    // Password strength validation
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 },
      );
    }

    // Role validation
    if (role && !isAdminRole(role)) {
      return NextResponse.json(
        { error: `Invalid role. Must be one of: ${ADMIN_ROLES.join(", ")}` },
        { status: 400 },
      );
    }

    // Prevent non-super_admin from creating super_admin accounts
    if (
      role === "super_admin" &&
      authResult.user?.profile?.role !== "super_admin"
    ) {
      return NextResponse.json(
        { error: "Only super admins can create super admin accounts" },
        { status: 403 },
      );
    }

    const { data, error } = await supabase
      .schema("api")
      .rpc("create_admin_account", {
        p_email: email,
        p_username: username,
        p_password: password,
        p_first_name: firstName,
        p_last_name: lastName,
        p_role: role && isAdminRole(role) ? role : DEFAULT_ADMIN_ROLE,
        p_department: department,
        p_phone: phone,
        p_created_by: authResult.user?.profile?.id,
      });

    if (error) {
      console.error("Error creating account:", error);

      return NextResponse.json(
        { error: error.message || "Failed to create account" },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
