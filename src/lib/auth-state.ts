import type { QueryClient } from "@tanstack/react-query";
import { clearStoredCompanyId } from "./access-flow";

// Keep the observed account query attached: QueryClient.clear() detaches its
// observer, so writing null to a newly created query leaves the old UI signed in.
export function resetAuthenticatedState(queryClient: QueryClient): void {
  const user = queryClient.getQueryData<{ id: string } | null>(["auth-user"]);
  if (user) clearStoredCompanyId(user.id);
  queryClient.setQueryData(["auth-user"], null);
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth-user" });
}

export async function endAuthenticatedSession(
  queryClient: QueryClient,
  userId: string,
  signOut: () => Promise<{ error: unknown }>,
): Promise<void> {
  await queryClient.cancelQueries();
  const { error } = await signOut();
  if (error) throw error;
  clearStoredCompanyId(userId);
  resetAuthenticatedState(queryClient);
}

// Transient intent, not a stored session or an authorization check. The auth
// provider consumes the URL fragment before the reset screen can inspect it.
let recoveryRequested = false;
export function markRecoveryRequested(): void { recoveryRequested = true; }
export function hasRecoveryRequest(): boolean { return recoveryRequested; }
export function clearRecoveryRequest(): void { recoveryRequested = false; }
// The provider rejects a password update for different reasons that need
// different next steps; a single "request a new link" message sent users with
// a rejected (weak) password in circles. Unknown failures stay "provider".
export type PasswordUpdateFailure = "weak" | "same" | "session" | "provider";
export function classifyPasswordUpdateError(error: unknown): PasswordUpdateFailure {
  const e = (typeof error === "object" && error !== null ? error : {}) as { code?: unknown; name?: unknown; status?: unknown };
  if (e.code === "weak_password" || e.name === "AuthWeakPasswordError") return "weak";
  if (e.code === "same_password") return "same";
  if (e.name === "AuthSessionMissingError" || e.code === "session_not_found" || e.code === "session_expired" || e.status === 401 || e.status === 403) return "session";
  return "provider";
}
