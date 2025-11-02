"use server";

import { cookies } from "next/headers";

import { AdminAccount, AccountFormData, AccountFilters } from "./types";

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session_token");

  return {
    "Content-Type": "application/json",
    Cookie: `session_token=${sessionToken?.value}`,
  };
}

export async function getAccounts(filters?: AccountFilters) {
  try {
    const params = new URLSearchParams();

    if (filters?.search) params.append("search", filters.search);
    if (filters?.role && filters.role !== "all")
      params.append("role", filters.role);
    if (filters?.status && filters.status !== "all")
      params.append("status", filters.status);
    if (filters?.department) params.append("department", filters.department);

    const response = await fetch(`${API_URL}/api/admin/accounts?${params}`, {
      method: "GET",
      headers: await getAuthHeaders(),
      cache: "no-store",
    });

    if (!response.ok) {
      const error = await response.json();

      return {
        success: false,
        error: error.error || "Failed to fetch accounts",
      };
    }

    const data = await response.json();

    return {
      success: true,
      data: data.data as AdminAccount[],
      total: data.total,
    };
  } catch (error) {
    console.error("Error fetching accounts:", error);

    return { success: false, error: "Failed to fetch accounts" };
  }
}

export async function getAccount(id: string) {
  try {
    const response = await fetch(`${API_URL}/api/admin/accounts/${id}`, {
      method: "GET",
      headers: await getAuthHeaders(),
      cache: "no-store",
    });

    if (!response.ok) {
      const error = await response.json();

      return { success: false, error: error.error || "Account not found" };
    }

    const data = await response.json();

    return { success: true, data: data.data as AdminAccount };
  } catch (error) {
    console.error("Error fetching account:", error);

    return { success: false, error: "Failed to fetch account" };
  }
}

export async function createAccount(formData: AccountFormData) {
  try {
    const response = await fetch(`${API_URL}/api/admin/accounts`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || "Failed to create account",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error creating account:", error);

    return { success: false, error: "Failed to create account" };
  }
}

export async function updateAccount(
  id: string,
  formData: Partial<AccountFormData>,
) {
  try {
    const response = await fetch(`${API_URL}/api/admin/accounts/${id}`, {
      method: "PUT",
      headers: await getAuthHeaders(),
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || "Failed to update account",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error updating account:", error);

    return { success: false, error: "Failed to update account" };
  }
}

export async function deleteAccount(id: string, hardDelete: boolean = false) {
  try {
    const params = hardDelete ? "?hard=true" : "";
    const response = await fetch(
      `${API_URL}/api/admin/accounts/${id}${params}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || "Failed to delete account",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error deleting account:", error);

    return { success: false, error: "Failed to delete account" };
  }
}

export async function resetPassword(id: string, password: string) {
  try {
    const response = await fetch(
      `${API_URL}/api/admin/accounts/${id}/reset-password`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ password }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || "Failed to reset password",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error resetting password:", error);

    return { success: false, error: "Failed to reset password" };
  }
}

export async function toggleAccountStatus(id: string) {
  try {
    const response = await fetch(
      `${API_URL}/api/admin/accounts/${id}/toggle-status`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || "Failed to toggle status" };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error toggling status:", error);

    return { success: false, error: "Failed to toggle status" };
  }
}

export async function generatePassword(): Promise<string> {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%";
  let password = "";

  // Ensure at least one of each required type
  password += "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 25)]; // Uppercase
  password += "abcdefghjkmnpqrstuvwxyz"[Math.floor(Math.random() * 24)]; // Lowercase
  password += "23456789"[Math.floor(Math.random() * 8)]; // Number
  password += "!@#$%"[Math.floor(Math.random() * 5)]; // Special

  // Fill the rest randomly
  for (let i = 4; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }

  // Shuffle the password
  return password
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");
}
