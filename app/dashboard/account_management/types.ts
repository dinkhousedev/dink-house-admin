import type { AdminRole } from "@/config/roles";
export type { AdminRole } from "@/config/roles";

export interface AdminAccount {
  id: string;
  account_id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: AdminRole;
  department?: string;
  phone?: string;
  is_active: boolean;
  is_verified: boolean;
  last_login?: string;
  failed_login_attempts?: number;
  locked_until?: string;
  created_at: string;
  updated_at: string;
}

export interface AccountFormData {
  email: string;
  username: string;
  password?: string;
  firstName: string;
  lastName: string;
  role: AdminRole;
  department?: string;
  phone?: string;
  isActive?: boolean;
}

export interface AccountFilters {
  search?: string;
  role?: AdminRole | "all";
  status?: "active" | "inactive" | "all";
  department?: string;
}

export interface AccountStats {
  total_accounts: number;
  active_accounts: number;
  inactive_accounts: number;
  by_role: Record<AdminRole, number>;
  recent_logins: number;
  locked_accounts: number;
}
