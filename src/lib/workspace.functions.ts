import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { calculatePayrollEstimate, existingPayrollDeductions, payrollMonthEnd } from "./payroll";
import type { AttendanceRecord, AuditLog, Company, Department, Employee, LeaveRequest, LeaveType, PayrollItem, PayrollPeriod, Role, WorkspaceData } from "./mizan-types";

const companyIdSchema = z.string().uuid();
const employeeSchema = z.object({
  employee_code: z.string().trim().min(2).max(30),
  full_name: z.string().trim().min(2).max(120),
  full_name_ar: z.string().trim().max(120).nullable(),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).nullable(),
  department_id: z.string().uuid().nullable(),
  job_title: z.string().trim().min(2).max(120),
  employment_status: z.enum(["active", "on_leave", "probation", "terminated"]),
  salary_basis: z.enum(["monthly", "daily", "hourly"]),
  base_salary: z.number().min(0).max(100000000),
  allowances: z.number().min(0).max(100000000),
  start_date: z.string().date(),
  manager_id: z.string().uuid().nullable().optional(),
});

const attendanceSchema = z.object({
  id: z.string().uuid().optional(),
  employee_id: z.string().uuid(),
  work_date: z.string().date(),
  check_in: z.string().max(60).nullable(),
  check_out: z.string().max(60).nullable(),
  status: z.enum(["present", "late", "absent", "remote", "day_off"]),
  notes: z.string().trim().max(500).nullable(),
  correction_reason: z.string().trim().max(500).nullable().optional(),
});

const leaveSchema = z.object({
  employee_id: z.string().uuid(),
  leave_type_id: z.string().uuid(),
  start_date: z.string().date(),
  end_date: z.string().date(),
  days: z.number().positive().max(366),
  reason: z.string().trim().max(1000),
}).refine((value) => value.end_date >= value.start_date, { message: "End date must be after start date" });

function asNumber(value: number | string) { return Number(value); }

function omitUndefined<T extends Record<string, unknown>>(value: T): { [K in keyof T]?: Exclude<T[K], undefined> } {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)) as { [K in keyof T]?: Exclude<T[K], undefined> };
}

function normalizeAuditDetails(value: unknown): AuditLog["details"] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const details: AuditLog["details"] = {};
  for (const [key, item] of Object.entries(value)) {
    if (item === null || typeof item === "string" || typeof item === "number" || typeof item === "boolean") {
      details[key] = item;
    } else if (Array.isArray(item)) {
      const strings = item.filter((entry): entry is string => typeof entry === "string");
      if (strings.length === item.length) details[key] = strings;
    }
  }
  return details;
}

export const getMyCompanies = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: memberships, error } = await context.supabase
      .from("memberships").select("company_id").eq("user_id", context.userId).eq("status", "active");
    if (error) throw new Error("Could not load your companies");
    const ids = (memberships ?? []).map((item) => item.company_id);
    if (!ids.length) return [];
    const [{ data: companies, error: companyError }, { data: roles, error: roleError }] = await Promise.all([
      context.supabase.from("companies").select("id, name, name_ar").in("id", ids).order("name"),
      context.supabase.from("user_roles").select("company_id, role").eq("user_id", context.userId).in("company_id", ids),
    ]);
    if (companyError || roleError) throw new Error("Could not load your companies");
    return (companies ?? []).map((company) => ({
      ...company,
      role: (roles ?? []).find((role) => role.company_id === company.id)?.role ?? "employee",
    }));
  });

export const setupCompany = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({
    name: z.string().trim().min(2).max(120), name_ar: z.string().trim().max(120),
    industry: z.string().trim().min(2).max(80), country: z.string().length(2),
    timezone: z.string().max(80), currency: z.string().length(3),
    work_week: z.array(z.enum(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"])).min(1).max(7), workday_start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), workday_end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    admin_name: z.string().trim().min(2).max(120),
  }))
  .handler(async ({ data, context }) => {
    const { data: companyId, error } = await context.supabase.rpc("create_company", {
      _name: data.name, _name_ar: data.name_ar, _industry: data.industry, _country: data.country,
      _timezone: data.timezone, _currency: data.currency, _work_week: data.work_week,
      _workday_start: data.workday_start, _workday_end: data.workday_end, _admin_name: data.admin_name,
    });
    if (error) throw new Error("Could not create the company. Please review the details and try again.");
    return { companyId };
  });

export const getWorkspace = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema }))
  .handler(async ({ data, context }): Promise<WorkspaceData> => {
    const db = context.supabase;
    const companyId = data.companyId;
    const [companyResult, roleResult, departmentsResult, employeesResult, attendanceResult, leaveTypesResult, leaveRequestsResult, periodsResult, itemsResult, auditResult] = await Promise.all([
      db.from("companies").select("id, name, name_ar, industry, country, timezone, currency, work_week, workday_start, workday_end").eq("id", companyId).single(),
      db.from("user_roles").select("role").eq("company_id", companyId).eq("user_id", context.userId),
      db.from("departments").select("id, company_id, name, name_ar").eq("company_id", companyId).order("name").limit(100),
      db.from("employees").select("id, company_id, user_id, department_id, manager_id, employee_code, full_name, full_name_ar, email, phone, job_title, employment_status, salary_basis, base_salary, allowances, start_date").eq("company_id", companyId).order("created_at", { ascending: false }).limit(500),
      db.from("attendance_records").select("id, company_id, employee_id, work_date, check_in, check_out, status, notes, correction_reason").eq("company_id", companyId).order("work_date", { ascending: false }).limit(1000),
      db.from("leave_types").select("id, company_id, name, name_ar, annual_allowance, is_paid").eq("company_id", companyId).order("name").limit(50),
      db.from("leave_requests").select("id, company_id, employee_id, leave_type_id, start_date, end_date, days, reason, status, review_note, reviewed_at").eq("company_id", companyId).order("created_at", { ascending: false }).limit(500),
      db.from("payroll_periods").select("id, company_id, period_month, status, notes").eq("company_id", companyId).order("period_month", { ascending: false }).limit(24),
      db.from("payroll_items").select("id, company_id, payroll_period_id, employee_id, base_salary, allowances, deductions, unpaid_leave_days, net_estimate").eq("company_id", companyId).order("created_at", { ascending: false }).limit(1000),
      db.from("audit_logs").select("id, company_id, action, entity_type, entity_id, details, created_at").eq("company_id", companyId).order("created_at", { ascending: false }).limit(40),
    ]);
    const failure = companyResult.error || roleResult.error || departmentsResult.error || employeesResult.error || attendanceResult.error || leaveTypesResult.error || leaveRequestsResult.error || periodsResult.error || itemsResult.error || auditResult.error;
    if (failure || !companyResult.data) throw new Error("Could not load this company workspace");
    const roleOrder: Role[] = ["owner", "admin", "manager", "employee"];
    const availableRoles = (roleResult.data ?? []).map((row) => row.role as Role);
    const role = roleOrder.find((item) => availableRoles.includes(item)) ?? "employee";
    return {
      company: companyResult.data as Company,
      role,
      departments: (departmentsResult.data ?? []) as Department[],
      employees: (employeesResult.data ?? []).map((row) => ({ ...row, base_salary: asNumber(row.base_salary), allowances: asNumber(row.allowances) })) as Employee[],
      attendance: (attendanceResult.data ?? []) as AttendanceRecord[],
      leaveTypes: (leaveTypesResult.data ?? []).map((row) => ({ ...row, annual_allowance: asNumber(row.annual_allowance) })) as LeaveType[],
      leaveRequests: (leaveRequestsResult.data ?? []).map((row) => ({ ...row, days: asNumber(row.days) })) as LeaveRequest[],
      payrollPeriods: (periodsResult.data ?? []) as PayrollPeriod[],
      payrollItems: (itemsResult.data ?? []).map((row) => ({ ...row, base_salary: asNumber(row.base_salary), allowances: asNumber(row.allowances), deductions: asNumber(row.deductions), unpaid_leave_days: asNumber(row.unpaid_leave_days), net_estimate: asNumber(row.net_estimate) })) as PayrollItem[],
      auditLogs: (auditResult.data ?? []).map((row) => ({ ...row, details: normalizeAuditDetails(row.details) })) as AuditLog[],
    };
  });

async function recordAudit(context: { supabase: any; userId: string }, companyId: string, action: string, entityType: string, entityId: string | null, details: AuditLog["details"] = {}) {
  await context.supabase.from("audit_logs").insert({ company_id: companyId, actor_id: context.userId, action, entity_type: entityType, entity_id: entityId, details });
}

async function assertEmployeeInCompany(context: { supabase: any }, companyId: string, employeeId: string) {
  const { data: employee, error } = await context.supabase.from("employees").select("id").eq("id", employeeId).eq("company_id", companyId).maybeSingle();
  if (error || !employee) throw new Error("Selected employee is not available in this company");
}

export const createEmployee = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, employee: employeeSchema }))
  .handler(async ({ data, context }) => {
    const { department_id: departmentId, manager_id: managerId } = data.employee;
    if (departmentId) {
      const { data: department, error } = await context.supabase.from("departments").select("id").eq("id", departmentId).eq("company_id", data.companyId).maybeSingle();
      if (error || !department) throw new Error("Selected department is not available in this company");
    }
    if (managerId) {
      const { data: manager, error } = await context.supabase.from("employees").select("id").eq("id", managerId).eq("company_id", data.companyId).maybeSingle();
      if (error || !manager) throw new Error("Selected manager is not available in this company");
    }
    const { data: employee, error } = await context.supabase.from("employees").insert({ ...data.employee, manager_id: managerId ?? null, company_id: data.companyId }).select("id").single();
    if (error) throw new Error(error.code === "23505" ? "Employee code or email already exists" : "Could not add this employee");
    await recordAudit(context, data.companyId, "employee.created", "employee", employee.id, { employee_code: data.employee.employee_code });
    return employee;
  });

export const editEmployee = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, employeeId: z.string().uuid(), employee: employeeSchema.partial() }))
  .handler(async ({ data, context }) => {
    const { department_id: departmentId, manager_id: managerId } = data.employee;
    if (managerId === data.employeeId) throw new Error("An employee cannot be their own manager");
    if (departmentId) {
      const { data: department, error } = await context.supabase.from("departments").select("id").eq("id", departmentId).eq("company_id", data.companyId).maybeSingle();
      if (error || !department) throw new Error("Selected department is not available in this company");
    }
    if (managerId) {
      const { data: manager, error } = await context.supabase.from("employees").select("id").eq("id", managerId).eq("company_id", data.companyId).maybeSingle();
      if (error || !manager) throw new Error("Selected manager is not available in this company");
    }
    const { data: updated, error } = await context.supabase.from("employees").update({ ...omitUndefined(data.employee), updated_at: new Date().toISOString() }).eq("id", data.employeeId).eq("company_id", data.companyId).select("id").maybeSingle();
    if (error || !updated) throw new Error("Could not update this employee");
    await recordAudit(context, data.companyId, "employee.updated", "employee", data.employeeId, { fields: Object.keys(data.employee) });
    return { success: true };
  });

export const saveAttendanceRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, record: attendanceSchema }))
  .handler(async ({ data, context }) => {
    const record = data.record;
    await assertEmployeeInCompany(context, data.companyId, record.employee_id);
    const payload = { company_id: data.companyId, employee_id: record.employee_id, work_date: record.work_date, check_in: record.check_in, check_out: record.check_out, status: record.status, notes: record.notes, corrected_by: context.userId, correction_reason: record.correction_reason ?? null, updated_at: new Date().toISOString() };
    const { data: saved, error } = await context.supabase.from("attendance_records").upsert(payload, { onConflict: "employee_id,work_date" }).select("id").single();
    if (error) throw new Error("Could not save this attendance record");
    await recordAudit(context, data.companyId, record.id ? "attendance.corrected" : "attendance.recorded", "attendance", saved.id, { work_date: record.work_date, status: record.status, reason: record.correction_reason ?? null });
    return saved;
  });

export const createLeaveRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, request: leaveSchema }))
  .handler(async ({ data, context }) => {
    await assertEmployeeInCompany(context, data.companyId, data.request.employee_id);
    const { data: leaveType, error: typeError } = await context.supabase.from("leave_types").select("id").eq("id", data.request.leave_type_id).eq("company_id", data.companyId).maybeSingle();
    if (typeError || !leaveType) throw new Error("Selected leave type is not available in this company");
    const { data: request, error } = await context.supabase.from("leave_requests").insert({ ...data.request, company_id: data.companyId, status: "pending" }).select("id").single();
    if (error) throw new Error("Could not submit this leave request");
    await recordAudit(context, data.companyId, "leave.requested", "leave_request", request.id, { start_date: data.request.start_date, end_date: data.request.end_date });
    return request;
  });

export const reviewLeaveRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, requestId: z.string().uuid(), status: z.enum(["approved", "rejected"]), note: z.string().trim().max(500) }))
  .handler(async ({ data, context }) => {
    const { data: reviewed, error } = await context.supabase.from("leave_requests").update({ status: data.status, review_note: data.note || null, reviewed_by: context.userId, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", data.requestId).eq("company_id", data.companyId).eq("status", "pending").select("id").maybeSingle();
    if (error || !reviewed) throw new Error("Could not review this leave request");
    await recordAudit(context, data.companyId, `leave.${data.status}`, "leave_request", data.requestId, { note: data.note });
    return { success: true };
  });

export const generatePayrollEstimate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) }))
  .handler(async ({ data, context }) => {
    const db = context.supabase;
    const monthStart = `${data.month}-01`;
    const [{ data: employees, error: employeesError }, { data: leaveTypes, error: typesError }] = await Promise.all([
      db.from("employees").select("id, base_salary, allowances").eq("company_id", data.companyId).in("employment_status", ["active", "on_leave", "probation"]).limit(500),
      db.from("leave_types").select("id, is_paid").eq("company_id", data.companyId).eq("is_paid", false).limit(20),
    ]);
    if (employeesError || typesError) throw new Error("Could not prepare this payroll estimate");
    if (!employees?.length) throw new Error("Add at least one active employee before preparing payroll");
    const { data: period, error: periodError } = await db.from("payroll_periods").upsert({ company_id: data.companyId, period_month: monthStart, created_by: context.userId, notes: "Estimate only. Not tax-compliant payroll or bank payment processing.", updated_at: new Date().toISOString() }, { onConflict: "company_id,period_month" }).select("id").single();
    if (periodError) throw new Error("Could not create this payroll period");
    const unpaidTypeIds = (leaveTypes ?? []).map((type) => type.id);
    const { data: unpaidLeave, error: unpaidLeaveError } = unpaidTypeIds.length ? await db.from("leave_requests").select("employee_id, days").eq("company_id", data.companyId).eq("status", "approved").in("leave_type_id", unpaidTypeIds).gte("start_date", monthStart).lte("start_date", payrollMonthEnd(data.month)).limit(1000) : { data: [], error: null };
    if (unpaidLeaveError) throw new Error("Could not load unpaid leave for this estimate");
    const { data: previousItems, error: previousItemsError } = await db.from("payroll_items").select("employee_id, deductions").eq("company_id", data.companyId).eq("payroll_period_id", period.id).limit(500);
    if (previousItemsError) throw new Error("Could not load the previous estimate");
    const previousDeductions = (previousItems ?? []).map((item) => ({ employee_id: item.employee_id, deductions: Number(item.deductions) }));
    const items = employees.map((employee) => {
      const unpaidLeaveDays = (unpaidLeave ?? []).filter((leave) => leave.employee_id === employee.id).reduce((sum, leave) => sum + Number(leave.days), 0);
      const baseSalary = Number(employee.base_salary);
      const allowances = Number(employee.allowances);
      const deductions = existingPayrollDeductions(previousDeductions, employee.id);
      return { company_id: data.companyId, payroll_period_id: period.id, employee_id: employee.id, base_salary: baseSalary, allowances, deductions, unpaid_leave_days: unpaidLeaveDays, net_estimate: calculatePayrollEstimate({ baseSalary, allowances, deductions, unpaidLeaveDays }), updated_at: new Date().toISOString() };
    });
    const { error: itemsError } = await db.from("payroll_items").upsert(items, { onConflict: "payroll_period_id,employee_id" });
    if (itemsError) throw new Error("Could not save payroll items");
    await recordAudit(context, data.companyId, "payroll.generated", "payroll_period", period.id, { month: data.month, employees: employees.length });
    return { periodId: period.id };
  });

export const updateCompanySettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, company: z.object({ name: z.string().trim().min(2).max(120).optional(), name_ar: z.string().trim().max(120).nullable().optional(), industry: z.string().trim().max(80).optional(), country: z.string().length(2).optional(), timezone: z.string().max(80).optional(), currency: z.string().length(3).optional(), workday_start: z.string().max(8).optional(), workday_end: z.string().max(8).optional() }) }))
  .handler(async ({ data, context }) => {
    const { data: updated, error } = await context.supabase.from("companies").update({ ...omitUndefined(data.company), updated_at: new Date().toISOString() }).eq("id", data.companyId).select("id").maybeSingle();
    if (error || !updated) throw new Error("Could not update company settings");
    await recordAudit(context, data.companyId, "company.updated", "company", data.companyId, { fields: Object.keys(data.company) });
    return { success: true };
  });

export const createDepartment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ companyId: companyIdSchema, name: z.string().trim().min(2).max(100), nameAr: z.string().trim().max(100) }))
  .handler(async ({ data, context }) => {
    const { data: department, error } = await context.supabase.from("departments").insert({ company_id: data.companyId, name: data.name, name_ar: data.nameAr || null }).select("id").single();
    if (error) throw new Error(error.code === "23505" ? "This department already exists" : "Could not add this department");
    await recordAudit(context, data.companyId, "department.created", "department", department.id, { name: data.name });
    return department;
  });
