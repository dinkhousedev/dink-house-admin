import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { requireAdminRole } from "@/lib/auth-helper";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
      })
    : null;

// POST /api/admin/accounts/[id]/reset-password - Reset account password
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    // Check authentication and authorization - only super_admin and admin can reset passwords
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
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { error: "Password is required" },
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

    // Check for basic password requirements
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!(hasUpperCase && hasLowerCase && hasNumber)) {
      return NextResponse.json(
        { error: "Password must contain uppercase, lowercase, and numbers" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .schema("api")
      .rpc("reset_admin_password", {
        p_account_id: params.id,
        p_new_password: password,
        p_reset_by: authResult.user?.profile?.id,
      });

    if (error) {
      console.error("Error resetting password:", error);

      return NextResponse.json(
        { error: error.message || "Failed to reset password" },
        { status: 500 },
      );
    }

    if (!data?.success) {
      return NextResponse.json(
        { error: data?.error || "Failed to reset password" },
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
