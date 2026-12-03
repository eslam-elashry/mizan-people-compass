import type { WorkspaceData } from "./mizan-types";

const companyId = "00000000-0000-4000-8000-000000000001";
const departments = [
  { id: "00000000-0000-4000-8000-000000000101", company_id: companyId, name: "Operations", name_ar: "العمليات" },
  { id: "00000000-0000-4000-8000-000000000102", company_id: companyId, name: "Sales", name_ar: "المبيعات" },
  { id: "00000000-0000-4000-8000-000000000103", company_id: companyId, name: "Finance", name_ar: "المالية" },
  { id: "00000000-0000-4000-8000-000000000104", company_id: companyId, name: "People & Culture", name_ar: "الموارد البشرية" },
];

const employeeRows = [
  ["201", "101", "EMP-001", "Omar Demo", "عمر تجريبي", "omar.demo@example.invalid", "Operations Manager", "active", 22000, 2500, "2024-02-01"],
  ["202", "102", "EMP-002", "Salma Example", "سلمى مثال", "salma.example@example.invalid", "Sales Lead", "active", 18000, 3000, "2024-06-15"],
  ["203", "103", "EMP-003", "Karim Sample", "كريم عينة", "karim.sample@example.invalid", "Accountant", "active", 15500, 1200, "2025-01-10"],
  ["204", "104", "EMP-004", "Mona Placeholder", "منى تجريبية", "mona.placeholder@example.invalid", "HR Specialist", "active", 14500, 1000, "2025-03-01"],
  ["205", "102", "EMP-005", "Youssef Test", "يوسف اختبار", "youssef.test@example.invalid", "Sales Executive", "probation", 10500, 800, "2026-10-01"],
  ["206", "101", "EMP-006", "Nour Fictional", "نور افتراضية", "nour.fictional@example.invalid", "Logistics Coordinator", "active", 12000, 900, "2025-08-20"],
  ["207", "101", "EMP-007", "Hassan Mock", "حسن تجريبي", "hassan.mock@example.invalid", "Warehouse Supervisor", "on_leave", 13500, 1000, "2024-11-05"],
  ["208", "103", "EMP-008", "Farida Demo", "فريدة تجريبية", "farida.demo@example.invalid", "Finance Assistant", "active", 11000, 700, "2026-01-12"],
] as const;

export function createDemoWorkspace(): WorkspaceData {
  const employees = employeeRows.map((row) => ({
    id: `00000000-0000-4000-8000-000000000${row[0]}`,
    company_id: companyId,
    user_id: null,
    department_id: `00000000-0000-4000-8000-000000000${row[1]}`,
    manager_id: null,
    employee_code: row[2], full_name: row[3], full_name_ar: row[4], email: row[5], phone: null,
    job_title: row[6], employment_status: row[7], salary_basis: "monthly" as const,
    base_salary: row[8], allowances: row[9], start_date: row[10],
  }));
  const leaveTypes = [
    { id: "00000000-0000-4000-8000-000000000301", company_id: companyId, name: "Annual leave", name_ar: "إجازة سنوية", annual_allowance: 21, is_paid: true },
    { id: "00000000-0000-4000-8000-000000000302", company_id: companyId, name: "Sick leave", name_ar: "إجازة مرضية", annual_allowance: 14, is_paid: true },
    { id: "00000000-0000-4000-8000-000000000303", company_id: companyId, name: "Unpaid leave", name_ar: "إجازة بدون أجر", annual_allowance: 0, is_paid: false },
  ];
  const attendanceStatuses = ["present", "late", "present", "present", "absent", "present", "day_off"] as const;
  const checkIns = ["08:52", "09:18", "08:58", "08:47", null, "09:03", null];
  const attendance = employees.slice(0, 7).map((employee, index) => ({
    id: `demo-attendance-${index + 1}`, company_id: companyId, employee_id: employee.id, work_date: "2026-12-03",
    check_in: checkIns[index] ? `2026-12-03T${checkIns[index]}:00+02:00` : null,
    check_out: index === 0 ? "2026-12-03T17:05:00+02:00" : null,
    status: attendanceStatuses[index] ?? "present", notes: "Fictional demo record",
  }));
  const leaveRequests = [
    { id: "00000000-0000-4000-8000-000000000401", company_id: companyId, employee_id: employees[4]!.id, leave_type_id: leaveTypes[0]!.id, start_date: "2026-12-14", end_date: "2026-12-16", days: 3, reason: "Fictional family commitment", status: "pending" as const },
    { id: "00000000-0000-4000-8000-000000000402", company_id: companyId, employee_id: employees[5]!.id, leave_type_id: leaveTypes[1]!.id, start_date: "2026-12-07", end_date: "2026-12-07", days: 1, reason: "Fictional medical appointment", status: "pending" as const },
    { id: "00000000-0000-4000-8000-000000000403", company_id: companyId, employee_id: employees[6]!.id, leave_type_id: leaveTypes[0]!.id, start_date: "2026-12-01", end_date: "2026-12-04", days: 4, reason: "Fictional annual leave", status: "approved" as const, reviewed_at: "2026-11-28T10:00:00Z" },
  ];
  const payrollPeriods = [{ id: "00000000-0000-4000-8000-000000000501", company_id: companyId, period_month: "2026-11-01", status: "draft" as const, notes: "Illustrative estimate only; not tax-compliant payroll." }];
  const payrollItems = employees.map((employee, index) => ({
    id: `demo-payroll-${index + 1}`, company_id: companyId, payroll_period_id: payrollPeriods[0]!.id,
    employee_id: employee.id, base_salary: employee.base_salary, allowances: employee.allowances,
    deductions: index === 2 ? 250 : 0, unpaid_leave_days: index === 6 ? 2 : 0,
    net_estimate: employee.base_salary + employee.allowances - (index === 2 ? 250 : 0) - (index === 6 ? 1227.27 : 0),
  }));
  return {
    company: { id: companyId, name: "Nile Bloom Trading — Demo", name_ar: "نايل بلوم للتجارة — تجريبي", industry: "Retail", country: "EG", timezone: "Africa/Cairo", currency: "EGP", work_week: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"], workday_start: "09:00", workday_end: "17:00" },
    role: "owner", departments, employees, attendance, leaveTypes, leaveRequests, payrollPeriods, payrollItems,
    auditLogs: [
      { id: "demo-audit-1", company_id: companyId, action: "attendance.corrected", entity_type: "attendance", entity_id: attendance[1]!.id, details: { reason: "Fictional manual correction" }, created_at: "2026-12-03T09:30:00Z" },
      { id: "demo-audit-2", company_id: companyId, action: "leave.approved", entity_type: "leave_request", entity_id: leaveRequests[2]!.id, details: {}, created_at: "2026-11-28T10:00:00Z" },
      { id: "demo-audit-3", company_id: companyId, action: "demo.seeded", entity_type: "company", entity_id: companyId, details: { illustrative: true }, created_at: "2026-11-01T09:00:00Z" },
    ],
  };
}

export const demoAttendanceTrend = [
  { day: "27 Nov", dayAr: "٢٧ نوفمبر", present: 6, late: 1, absent: 1 },
  { day: "30 Nov", dayAr: "٣٠ نوفمبر", present: 7, late: 0, absent: 1 },
  { day: "1 Dec", dayAr: "١ ديسمبر", present: 6, late: 1, absent: 1 },
  { day: "2 Dec", dayAr: "٢ ديسمبر", present: 7, late: 1, absent: 0 },
  { day: "3 Dec", dayAr: "٣ ديسمبر", present: 4, late: 1, absent: 1 },
];
