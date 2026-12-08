import { describe, expect, it } from "vitest";
import { isRecoveryHash, resolveCompanySelection } from "./access-flow";
import type { CompanyMembership } from "./mizan-types";

const companies: CompanyMembership[] = [
  { id: "11111111-1111-4111-8111-111111111111", name: "First", name_ar: null, role: "owner" },
  { id: "22222222-2222-4222-8222-222222222222", name: "Second", name_ar: null, role: "admin" },
];

describe("Account access flow", () => {
  it("accepts only a Supabase recovery link hash", () => {
    expect(isRecoveryHash("#access_token=example&type=recovery")).toBe(true);
    expect(isRecoveryHash("#access_token=example&type=signup")).toBe(false);
    expect(isRecoveryHash("")).toBe(false);
  });

  it("restores the selected company only when the user still belongs to it", () => {
    expect(resolveCompanySelection(companies[1]!.id, companies)).toBe(companies[1]!.id);
    expect(resolveCompanySelection("33333333-3333-4333-8333-333333333333", companies)).toBe(companies[0]!.id);
  });

  it("uses no company when the account has no active memberships", () => {
    expect(resolveCompanySelection(null, [])).toBeNull();
  });
});
