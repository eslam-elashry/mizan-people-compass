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