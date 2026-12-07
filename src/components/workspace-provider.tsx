import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createDemoWorkspace } from "@/lib/demo-data";
import { calculateLeaveDays, calculatePayrollEstimate } from "@/lib/payroll";
import type { AttendanceInput, EmployeeInput, LeaveInput, LeaveStatus, WorkspaceActions, WorkspaceContextValue, WorkspaceData } from "@/lib/mizan-types";
import { createDepartment, createEmployee, createLeaveRequest, editEmployee, generatePayrollEstimate, getWorkspace, reviewLeaveRequest, saveAttendanceRecord, updateCompanySettings } from "@/lib/workspace.functions";

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("useWorkspace must be used inside a workspace provider");
  return value;
}

function makeDemoActions(setData: React.Dispatch<React.SetStateAction<WorkspaceData>>): WorkspaceActions {
  return {
    addEmployee: async (input) => {
      setData((current) => {
        const employee = { ...input, id: crypto.randomUUID(), company_id: current.company.id, user_id: null, manager_id: input.manager_id ?? null };
        return { ...current, employees: [employee, ...current.employees], auditLogs: [{ id: crypto.randomUUID(), company_id: current.company.id, action: "employee.created", entity_type: "employee", entity_id: employee.id, details: { demo: true }, created_at: new Date().toISOString() }, ...current.auditLogs] };
      });
    },
    updateEmployee: async (id, input) => {
      setData((current) => ({ ...current, employees: current.employees.map((employee) => employee.id === id ? { ...employee, ...input } : employee) }));
    },
    saveAttendance: async (input: AttendanceInput) => {
      setData((current) => {
        const existing = current.attendance.find((record) => record.employee_id === input.employee_id && record.work_date === input.work_date);
        const record = { ...input, id: existing?.id ?? crypto.randomUUID(), company_id: current.company.id };
        return { ...current, attendance: [record, ...current.attendance.filter((item) => item.id !== existing?.id)], auditLogs: [{ id: crypto.randomUUID(), company_id: current.company.id, action: existing ? "attendance.corrected" : "attendance.recorded", entity_type: "attendance", entity_id: record.id, details: { reason: input.correction_reason ?? null, demo: true }, created_at: new Date().toISOString() }, ...current.auditLogs] };
      });
    },
    requestLeave: async (input: LeaveInput) => {
      setData((current) => ({ ...current, leaveRequests: [{ ...input, id: crypto.randomUUID(), company_id: current.company.id, status: "pending" }, ...current.leaveRequests] }));
    },
    reviewLeave: async (id, status: Exclude<LeaveStatus, "pending" | "cancelled">, note) => {
      setData((current) => ({ ...current, leaveRequests: current.leaveRequests.map((request) => request.id === id ? { ...request, status, review_note: note, reviewed_at: new Date().toISOString() } : request), auditLogs: [{ id: crypto.randomUUID(), company_id: current.company.id, action: `leave.${status}`, entity_type: "leave_request", entity_id: id, details: { note, demo: true }, created_at: new Date().toISOString() }, ...current.auditLogs] }));
    },
    generatePayroll: async (month) => {
      setData((current) => {
        const periodMonth = `${month}-01`;
        const existing = current.payrollPeriods.find((period) => period.period_month === periodMonth);
        const period = existing ?? { id: crypto.randomUUID(), company_id: current.company.id, period_month: periodMonth, status: "draft" as const, notes: "Illustrative estimate only; not tax-compliant payroll." };
        const unpaidIds = current.leaveTypes.filter((type) => !type.is_paid).map((type) => type.id);
        const employees = current.employees.filter((employee) => employee.employment_status !== "terminated");
        const items = employees.map((employee) => {
          const unpaidLeaveDays = current.leaveRequests.filter((request) => request.employee_id === employee.id && request.status === "approved" && unpaidIds.includes(request.leave_type_id) && request.start_date.startsWith(month)).reduce((sum, request) => sum + request.days, 0);
          const previous = current.payrollItems.find((item) => item.payroll_period_id === period.id && item.employee_id === employee.id);
          const deductions = previous?.deductions ?? 0;
          return { id: previous?.id ?? crypto.randomUUID(), company_id: current.company.id, payroll_period_id: period.id, employee_id: employee.id, base_salary: employee.base_salary, allowances: employee.allowances, deductions, unpaid_leave_days: unpaidLeaveDays, net_estimate: calculatePayrollEstimate({ baseSalary: employee.base_salary, allowances: employee.allowances, deductions, unpaidLeaveDays }) };
        });
        return { ...current, payrollPeriods: [period, ...current.payrollPeriods.filter((item) => item.id !== period.id)], payrollItems: [...items, ...current.payrollItems.filter((item) => item.payroll_period_id !== period.id)] };
      });
    },
    updateCompany: async (input) => setData((current) => ({ ...current, company: { ...current.company, ...input } })),
    addDepartment: async (name, nameAr) => setData((current) => ({ ...current, departments: [...current.departments, { id: crypto.randomUUID(), company_id: current.company.id, name, name_ar: nameAr || null }] })),
  };
}

export function DemoWorkspaceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WorkspaceData>(() => createDemoWorkspace());
  const actions = useMemo(() => makeDemoActions(setData), []);
  const value: WorkspaceContextValue = { ...data, isDemo: true, isLoading: false, isRefreshing: false, error: null, actions, refresh: async () => setData(createDemoWorkspace()) };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function LiveWorkspaceProvider({ companyId, children }: { companyId: string; children: ReactNode }) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["workspace", companyId], queryFn: () => getWorkspace({ data: { companyId } }), retry: 1 });
  const addEmployeeFn = useServerFn(createEmployee);
  const editEmployeeFn = useServerFn(editEmployee);
  const saveAttendanceFn = useServerFn(saveAttendanceRecord);
  const requestLeaveFn = useServerFn(createLeaveRequest);
  const reviewLeaveFn = useServerFn(reviewLeaveRequest);
  const generatePayrollFn = useServerFn(generatePayrollEstimate);
  const updateCompanyFn = useServerFn(updateCompanySettings);
  const addDepartmentFn = useServerFn(createDepartment);
  const refresh = async () => { await queryClient.invalidateQueries({ queryKey: ["workspace", companyId] }); };
  const actions = useMemo<WorkspaceActions>(() => ({
    addEmployee: async (employee: EmployeeInput) => { await addEmployeeFn({ data: { companyId, employee } }); await refresh(); },
    updateEmployee: async (employeeId, employee) => { await editEmployeeFn({ data: { companyId, employeeId, employee } }); await refresh(); },
    saveAttendance: async (record) => { await saveAttendanceFn({ data: { companyId, record } }); await refresh(); },
    requestLeave: async (request) => { await requestLeaveFn({ data: { companyId, request } }); await refresh(); },
    reviewLeave: async (requestId, status, note) => { await reviewLeaveFn({ data: { companyId, requestId, status, note } }); await refresh(); },
    generatePayroll: async (month) => { await generatePayrollFn({ data: { companyId, month } }); await refresh(); },
    updateCompany: async (company) => { await updateCompanyFn({ data: { companyId, company } }); await refresh(); },
    addDepartment: async (name, nameAr) => { await addDepartmentFn({ data: { companyId, name, nameAr } }); await refresh(); },
  }), [companyId, addEmployeeFn, editEmployeeFn, saveAttendanceFn, requestLeaveFn, reviewLeaveFn, generatePayrollFn, updateCompanyFn, addDepartmentFn, queryClient]);

  const empty = useMemo<WorkspaceData>(() => ({ company: { id: companyId, name: "", name_ar: null, industry: "", country: "EG", timezone: "Africa/Cairo", currency: "EGP", work_week: [], workday_start: "09:00", workday_end: "17:00" }, role: "employee", departments: [], employees: [], attendance: [], leaveTypes: [], leaveRequests: [], payrollPeriods: [], payrollItems: [], auditLogs: [] }), [companyId]);
  const data = query.data ?? empty;
  const value: WorkspaceContextValue = { ...data, isDemo: false, isLoading: query.isLoading, isRefreshing: query.isRefetching, error: query.error instanceof Error ? query.error.message : null, actions, refresh };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function leaveDaysFor(startDate: string, endDate: string) {
  return calculateLeaveDays(startDate, endDate);
}
