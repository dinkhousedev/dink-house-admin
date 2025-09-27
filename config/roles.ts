export const ADMIN_ROLES = [
  "super_admin",
  "admin",
  "manager",
  "coach",
  "editor",
  "viewer",
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export const DEFAULT_ADMIN_ROLE: AdminRole = "viewer";

export const READ_ONLY_ADMIN_ROLES = ["viewer"] as const;
export type ReadOnlyAdminRole = (typeof READ_ONLY_ADMIN_ROLES)[number];

export type PrivilegedAdminRole = Exclude<AdminRole, ReadOnlyAdminRole>;

export const PRIVILEGED_ADMIN_ROLES: readonly PrivilegedAdminRole[] =
  ADMIN_ROLES.filter((role): role is PrivilegedAdminRole => role !== "viewer");

const adminRoleSet = new Set<AdminRole>(ADMIN_ROLES as AdminRole[]);
const privilegedAdminRoleSet = new Set<PrivilegedAdminRole>(
  PRIVILEGED_ADMIN_ROLES as PrivilegedAdminRole[],
);

export function isAdminRole(role: unknown): role is AdminRole {
  return typeof role === "string" && adminRoleSet.has(role as AdminRole);
}

export function isPrivilegedAdminRole(
  role: unknown,
): role is PrivilegedAdminRole {
  return (
    typeof role === "string" &&
    privilegedAdminRoleSet.has(role as PrivilegedAdminRole)
  );
}

export function sanitizeAdminRole(
  role: unknown,
  fallback: AdminRole | null = DEFAULT_ADMIN_ROLE,
): AdminRole | null {
  if (isAdminRole(role)) {
    return role;
  }

  return fallback;
}
