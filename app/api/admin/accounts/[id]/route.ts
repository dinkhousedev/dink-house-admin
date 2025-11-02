import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { ADMIN_ROLES, isAdminRole } from "@/config/roles";
import { requireAdminRole } from "@/lib/auth-helper";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      })
    : null;

// GET /api/admin/accounts/[id] - Get single account
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    // Check authentication and authorization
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

    const { data, error } = await supabase
      .schema("api")
      .rpc("get_admin_account", {
        p_account_id: params.id,
      });

    if (error) {
      console.error("Error fetching account:", error);

      return NextResponse.json(
        { error: "Failed to fetch account" },
        { status: 500 },
      );
    }

    if (!data?.success) {
      return NextResponse.json(
        { error: data?.error || "Account not found" },
        { status: 404 },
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

// PUT /api/admin/accounts/[id] - Update account
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    // Check authentication and authorization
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
    const { firstName, lastName, role, department, phone, isActive } = body;

    // Role validation
    if (role) {
      if (!isAdminRole(role)) {
        return NextResponse.json(
          { error: `Invalid role. Must be one of: ${ADMIN_ROLES.join(", ")}` },
          { status: 400 },
        );
      }

      // Prevent non-super_admin from setting super_admin role
      if (
        role === "super_admin" &&
        authResult.user?.profile?.role !== "super_admin"
      ) {
        return NextResponse.json(
          { error: "Only super admins can assign super admin role" },
          { status: 403 },
        );
      }
    }

    // Prevent self role downgrade for super_admin
    if (
      params.id === authResult.user?.profile?.id &&
      authResult.user?.profile?.role === "super_admin" &&
      role &&
      role !== "super_admin"
    ) {
      return NextResponse.json(
        { error: "Cannot downgrade your own super admin role" },
        { status: 403 },
      );
    }

    const { data, error } = await supabase
      .schema("api")
      .rpc("update_admin_account", {
        p_account_id: params.id,
        p_first_name: firstName,
        p_last_name: lastName,
        p_role: role,
        p_department: department,
        p_phone: phone,
        p_is_active: isActive,
        p_updated_by: authResult.user?.profile?.id,
      });

    if (error) {
      console.error("Error updating account:", error);

      return NextResponse.json(
        { error: error.message || "Failed to update account" },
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

// DELETE /api/admin/accounts/[id] - Delete/deactivate account
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    // Check authentication and authorization - only super_admin and admin can delete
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
    const hardDelete = searchParams.get("hard") === "true";

    // Only super_admin can hard delete
    if (hardDelete && authResult.user?.profile?.role !== "super_admin") {
      return NextResponse.json(
        { error: "Only super admins can permanently delete accounts" },
        { status: 403 },
      );
    }

    const { data, error } = await supabase
      .schema("api")
      .rpc("delete_admin_account", {
        p_account_id: params.id,
        p_hard_delete: hardDelete,
        p_deleted_by: authResult.user?.profile?.id,
      });

    if (error) {
      console.error("Error deleting account:", error);

      return NextResponse.json(
        { error: error.message || "Failed to delete account" },
        { status: 500 },
      );
    }

    if (!data?.success) {
      return NextResponse.json(
        { error: data?.error || "Failed to delete account" },
        { status: 400 },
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
