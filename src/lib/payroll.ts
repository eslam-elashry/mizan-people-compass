export function payrollMonthEnd(month: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Invalid payroll month");
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year!, monthNumber!, 0)).toISOString().slice(0, 10);
}

export function existingPayrollDeductions(items: Array<{ employee_id: string; deductions: number }>, employeeId: string): number {
  return items.find((item) => item.employee_id === employeeId)?.deductions ?? 0;
}

export interface PayrollEstimateInput {
  baseSalary: number;
  allowances: number;
  deductions: number;
  unpaidLeaveDays: number;
  workingDays?: number;
}

export function calculatePayrollEstimate({
  baseSalary,
  allowances,
  deductions,
  unpaidLeaveDays,
  workingDays = 22,
}: PayrollEstimateInput): number {
  if (workingDays <= 0) throw new Error("Working days must be greater than zero");
  const unpaidLeaveDeduction = (baseSalary / workingDays) * Math.max(0, unpaidLeaveDays);
  return Math.max(0, Math.round((baseSalary + allowances - deductions - unpaidLeaveDeduction) * 100) / 100);
}

export function calculateLeaveDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 0;
  let count = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    const day = cursor.getUTCDay();
    if (day !== 5 && day !== 6) count += 1;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return count;
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}
