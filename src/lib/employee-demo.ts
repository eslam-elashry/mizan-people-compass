import { z } from "zod";
import type { Employee, EmployeeInput } from "./mizan-types";

const amount = z.preprocess((value) => value === "" ? undefined : Number(value), z.number().finite().min(0).max(100000000));
export const demoEmployeeSchema = z.object({
  employee_code: z.string().trim().min(2).max(30),
  full_name: z.string().trim().min(2).max(120),
  full_name_ar: z.string().trim().max(120).transform((value) => value || null),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).transform((value) => value || null),
  job_title: z.string().trim().min(2).max(120),
  department_id: z.string().uuid().or(z.literal("")).transform((value) => value || null),
  manager_id: z.string().uuid().or(z.literal("")).transform((value) => value || null),
  employment_status: z.enum(["active", "probation", "on_leave", "terminated"]),
  salary_basis: z.enum(["monthly", "daily", "hourly"]),
  base_salary: amount,
  allowances: amount,
  start_date: z.string().date(),
});

export function validateDemoEmployee(values: Record<string, unknown>, employees: Employee[], excludeEmployeeId?: string) {
  const parsed = demoEmployeeSchema.safeParse(values);
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string") errors[field] = "invalid";
    }
    return { errors, employee: null };
  }
  if (employees.some((item) => item.id !== excludeEmployeeId && item.employee_code.toLowerCase() === parsed.data.employee_code.toLowerCase())) errors['employee_code'] = "duplicate";
  if (employees.some((item) => item.id !== excludeEmployeeId && item.email.toLowerCase() === parsed.data.email.toLowerCase())) errors['email'] = "duplicate";
  const employee: EmployeeInput = parsed.data;
  return { errors, employee: Object.keys(errors).length ? null : employee };
}

export function filterDemoEmployees(employees: Employee[], search: string, department: string, status: string) {
  const query = search.trim().toLocaleLowerCase();
  return employees.filter((item) =>
    (department === "all" || item.department_id === department) &&
    (status === "all" || item.employment_status === status) &&
    [item.full_name, item.full_name_ar, item.employee_code, item.job_title, item.email, item.phone].some((value) => value?.toLocaleLowerCase().includes(query)),
  );
}