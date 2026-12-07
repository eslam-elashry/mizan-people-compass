import { describe, expect, it } from "vitest";
import { canManageEmployees } from "./employee-permissions";

describe("Employee management permissions", () => {
  it("allows owners and admins to create and edit employee records", () => {
    expect(canManageEmployees("owner")).toBe(true);
    expect(canManageEmployees("admin")).toBe(true);
  });

  it("keeps managers and employees read-only", () => {
    expect(canManageEmployees("manager")).toBe(false);
    expect(canManageEmployees("employee")).toBe(false);
  });
});
