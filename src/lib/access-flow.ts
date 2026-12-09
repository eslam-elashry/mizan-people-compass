import type { CompanyMembership } from "./mizan-types";

const activeCompanyPrefix = "mizan-active-company:";

export function isRecoveryHash(hash: string): boolean {
  return new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery";
}

export function resolveCompanySelection(preferredId: string | null, companies: CompanyMembership[]): string | null {
  if (preferredId && companies.some((company) => company.id === preferredId)) return preferredId;
  return companies[0]?.id ?? null;
}

export function readStoredCompanyId(userId: string): string | null {
  try {
    return window.localStorage.getItem(`${activeCompanyPrefix}${userId}`);
  } catch {
    return null;
  }
}

export function storeCompanyId(userId: string, companyId: string): void {
  try {
    window.localStorage.setItem(`${activeCompanyPrefix}${userId}`, companyId);
  } catch {
    // Company selection still works for this session when storage is unavailable.
  }
}

export function clearStoredCompanyId(userId: string): void {
  try {
    window.localStorage.removeItem(`${activeCompanyPrefix}${userId}`);
  } catch {
    // The mounted workspace still resets when browser storage is unavailable.
  }
}
