import { describe, expect, it } from "vitest";
import { existingPayrollDeductions, payrollMonthEnd } from "./payroll";

describe("Payroll estimate preparation", () => {
  it("uses the real last day of the selected month", () => {
    expect(payrollMonthEnd("2026-02")).toBe("2026-02-28");
    expect(payrollMonthEnd("2026-04")).toBe("2026-04-30");
  });

  it("rejects an invalid payroll month", () => {
    expect(() => payrollMonthEnd("2026-13")).toThrow("Invalid payroll month");
  });

  it("preserves an employee’s saved deductions when an estimate is regenerated", () => {
    const previous = [{ employee_id: "employee-1", deductions: 450 }, { employee_id: "employee-2", deductions: 100 }];
    expect(existingPayrollDeductions(previous, "employee-1")).toBe(450);
    expect(existingPayrollDeductions(previous, "new-employee")).toBe(0);
  });
});
