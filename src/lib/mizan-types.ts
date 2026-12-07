export type Locale = "ar" | "en";
export type Role = "owner" | "admin" | "manager" | "employee";
export type EmploymentStatus = "active" | "on_leave" | "probation" | "terminated";
export type AttendanceStatus = "present" | "late" | "absent" | "remote" | "day_off";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";
export type PayrollStatus = "draft" | "reviewed" | "finalized";

export interface Company {
  id: string;
  name: string;
  name_ar: string | null;
  industry: string;
  country: string;
  timezone: string;
  currency: string;
  work_week: string[];
  workday_start: string;
  workday_end: string;
}

export interface Department {
  id: string;
  company_id: string;
  name: string;
  name_ar: string | null;
}

export interface Employee {
  id: string;
  company_id: string;
  user_id: string | null;
  department_id: string | null;
  manager_id: string | null;
  employee_code: string;
  full_name: string;
  full_name_ar: string | null;
  email: string;
  phone: string | null;
  job_title: string;
  employment_status: EmploymentStatus;
  salary_basis: "monthly" | "daily" | "hourly";
  base_salary: number;
  allowances: number;
  start_date: string;
}

export type EmployeeInput = Omit<Employee, "id" | "company_id" | "user_id" | "manager_id"> & {
  manager_id?: string | null;
};

export interface AttendanceRecord {
  id: string;
  company_id: string;
  employee_id: string;
  work_date: string;
  check_in: string | null;
  check_out: string | null;
  status: AttendanceStatus;
  notes: string | null;
  correction_reason?: string | null;
}

export interface AttendanceInput {
  employee_id: string;
  work_date: string;
  check_in: string | null;
  check_out: string | null;
  status: AttendanceStatus;
  notes: string | null;
  correction_reason?: string | null;
  id?: string;
}

export interface LeaveType {
  id: string;
  company_id: string;
  name: string;
  name_ar: string | null;
  annual_allowance: number;
  is_paid: boolean;
}

export interface LeaveRequest {
  id: string;
  company_id: string;
  employee_id: string;
  leave_type_id: string;
  start_date: string;
  end_date: string;
  days: number;
  reason: string | null;
  status: LeaveStatus;
  review_note?: string | null;
  reviewed_at?: string | null;
}

export interface LeaveInput {
  employee_id: string;
  leave_type_id: string;
  start_date: string;
  end_date: string;
  days: number;
  reason: string;
}

export interface PayrollPeriod {
  id: string;
  company_id: string;
  period_month: string;
  status: PayrollStatus;
  notes: string | null;
}

export interface PayrollItem {
  id: string;
  company_id: string;
  payroll_period_id: string;
  employee_id: string;
  base_salary: number;
  allowances: number;
  deductions: number;
  unpaid_leave_days: number;
  net_estimate: number;
}

export interface AuditLog {
  id: string;
  company_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, string | number | boolean | null | string[]>;
  created_at: string;
}

export interface CompanyMembership {
  id: string;
  name: string;
  name_ar: string | null;
  role: Role;
}

export interface WorkspaceData {
  company: Company;
  role: Role;
  departments: Department[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaveTypes: LeaveType[];
  leaveRequests: LeaveRequest[];
  payrollPeriods: PayrollPeriod[];
  payrollItems: PayrollItem[];
  auditLogs: AuditLog[];
}

export interface WorkspaceActions {
  addEmployee: (input: EmployeeInput) => Promise<void>;
  updateEmployee: (id: string, input: Partial<EmployeeInput>) => Promise<void>;
  saveAttendance: (input: AttendanceInput) => Promise<void>;
  requestLeave: (input: LeaveInput) => Promise<void>;
  reviewLeave: (id: string, status: Exclude<LeaveStatus, "pending" | "cancelled">, note: string) => Promise<void>;
  generatePayroll: (month: string) => Promise<void>;
  updateCompany: (input: Partial<Company>) => Promise<void>;
  addDepartment: (name: string, nameAr: string) => Promise<void>;
}

export interface WorkspaceContextValue extends WorkspaceData {
  isDemo: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  actions: WorkspaceActions;
  refresh: () => Promise<void>;
}
