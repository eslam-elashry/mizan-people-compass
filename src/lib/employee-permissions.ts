import type { Role } from "./mizan-types";

export function canManageEmployees(role: Role) {
  return role === "owner" || role === "admin";
}
