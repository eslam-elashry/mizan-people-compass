import { describe, expect, it } from "vitest";
import { createDemoWorkspace } from "./demo-data";
import { filterDemoEmployees, validateDemoEmployee } from "./employee-demo";

const employees = createDemoWorkspace().employees;
const valid = { employee_code: "EMP-009", full_name: "Test Employee", full_name_ar: "موظف اختبار", email: "new@example.invalid", phone: "", job_title: "Designer", department_id: "", manager_id: "", employment_status: "active", salary_basis: "monthly", base_salary: "10000", allowances: "500", start_date: "2026-12-05" };
describe("Demo employee rules", () => {
  it("accepts model fields and normalizes optional values", () => {
    expect(validateDemoEmployee(valid, employees).employee).toMatchObject({ base_salary: 10000, allowances: 500, phone: null, department_id: null });
  });
  it("rejects invalid email", () => { expect(validateDemoEmployee({ ...valid, email: "invalid" }, employees).errors['email']).toBe("invalid"); });
  it("rejects negative salary", () => { expect(validateDemoEmployee({ ...valid, base_salary: "-1" }, employees).errors['base_salary']).toBe("invalid"); });
  it("requires salary rather than converting an empty value to zero", () => { expect(validateDemoEmployee({ ...valid, base_salary: "" }, employees).employee).toBeNull(); });
  it("rejects duplicate employee codes", () => { expect(validateDemoEmployee({ ...valid, employee_code: "emp-001" }, employees).errors['employee_code']).toBe("duplicate"); });
  it("rejects duplicate email addresses", () => { expect(validateDemoEmployee({ ...valid, email: "OMAR.DEMO@example.invalid" }, employees).errors['email']).toBe("duplicate"); });
  it("allows an employee to keep their own code and email while editing", () => {
    const current = employees[0]!;
    const result = validateDemoEmployee({ ...valid, employee_code: current.employee_code, email: current.email }, employees, current.id);
    expect(result.employee).not.toBeNull();
  });
  it("combines search, department, and status", () => {
    expect(filterDemoEmployees(employees, "Salma", "00000000-0000-4000-8000-000000000102", "active").map((item) => item.employee_code)).toEqual(["EMP-002"]);
    expect(filterDemoEmployees(employees, "Salma", "all", "probation")).toHaveLength(0);
  });
  it("searches Arabic names and restores all eight fictional records", () => {
    expect(filterDemoEmployees(employees, "عمر", "all", "all")).toHaveLength(1);
    expect(filterDemoEmployees(employees, "", "all", "all")).toHaveLength(8);
  });
});