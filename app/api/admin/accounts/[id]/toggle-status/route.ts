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

// POST /api/admin/accounts/[id]/toggle-status - Toggle account active status
export async function POST(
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

    // Prevent self deactivation
    if (params.id === authResult.user?.profile?.id) {
      return NextResponse.json(
        { error: "Cannot deactivate your own account" },
        { status: 403 },
      );
    }

    const { data, error } = await supabase
      .schema("api")
      .rpc("toggle_account_status", {
        p_account_id: params.id,
        p_toggled_by: authResult.user?.profile?.id,
      });

    if (error) {
      console.error("Error toggling status:", error);

      return NextResponse.json(
        { error: error.message || "Failed to toggle account status" },
        { status: 500 },
      );
    }

    if (!data?.success) {
      return NextResponse.json(
        { error: data?.error || "Failed to toggle account status" },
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
