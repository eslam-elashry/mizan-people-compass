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
