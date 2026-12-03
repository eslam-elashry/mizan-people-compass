import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "./mizan-types";

const messages = {
  ar: {
    brand: "ميزان HR", tagline: "إدارة موظفينك ببساطة.", language: "English", demo: "الوضع التجريبي",
    demoNotice: "بيانات خيالية للتوضيح. التعديلات هنا مؤقتة وتُعاد عند تحديث الصفحة.",
    dashboard: "نظرة عامة", employees: "الموظفون", attendance: "الحضور والانصراف", leave: "الإجازات",
    payroll: "إعداد الرواتب", selfService: "خدمة الموظف", reports: "التقارير", settings: "الإعدادات",
    home: "الرئيسية", features: "المميزات", pricing: "الباقات", faq: "الأسئلة الشائعة",
    startTrial: "ابدأ تجربتك", requestDemo: "اطلب عرضاً", exploreDemo: "استكشف النسخة التجريبية",
    signIn: "تسجيل الدخول", signOut: "تسجيل الخروج", signUp: "إنشاء حساب",
    search: "بحث", filter: "تصفية", add: "إضافة", edit: "تعديل", save: "حفظ", cancel: "إلغاء",
    export: "تصدير CSV", import: "استيراد CSV", viewAll: "عرض الكل", noResults: "لا توجد نتائج مطابقة",
    today: "اليوم", department: "القسم", allDepartments: "كل الأقسام", status: "الحالة", actions: "إجراءات",
    active: "نشط", probation: "تحت التجربة", onLeave: "في إجازة", terminated: "انتهت خدمته",
    present: "حاضر", late: "متأخر", absent: "غائب", remote: "عن بعد", dayOff: "يوم راحة",
    pending: "قيد المراجعة", approved: "مقبولة", rejected: "مرفوضة", cancelled: "ملغاة",
    draft: "مسودة", reviewed: "تمت المراجعة", finalized: "نهائي",
    employeeCount: "إجمالي الموظفين", todayAttendance: "حضور اليوم", absences: "غياب اليوم",
    pendingLeave: "طلبات إجازة معلقة", payrollEstimate: "تقدير رواتب الشهر",
    attendanceTrend: "اتجاه الحضور", departmentDistribution: "توزيع الأقسام", recentRequests: "أحدث طلبات الإجازة",
    quickActions: "إجراءات سريعة", addEmployee: "إضافة موظف", recordAttendance: "تسجيل حضور",
    requestLeave: "طلب إجازة", createPayroll: "إنشاء مسودة رواتب",
    payrollDisclaimer: "تقدير داخلي للمساعدة في إعداد الرواتب فقط؛ ليس نظاماً ضريبياً معتمداً ولا ينفذ مدفوعات بنكية.",
    sampleData: "بيانات توضيحية", liveData: "بيانات محفوظة", loading: "جارٍ تحميل مساحة العمل…",
    company: "الشركة", role: "الدور", notifications: "الإشعارات", noNotifications: "لا توجد إشعارات جديدة",
    owner: "مالك", admin: "مدير نظام", manager: "مدير", employee: "موظف",
  },
  en: {
    brand: "Mizan HR", tagline: "HR, made clear.", language: "العربية", demo: "Demo mode",
    demoNotice: "Fictional illustrative data. Demo edits are temporary and reset when you reload.",
    dashboard: "Overview", employees: "Employees", attendance: "Attendance", leave: "Leave",
    payroll: "Payroll prep", selfService: "Self-service", reports: "Reports", settings: "Settings",
    home: "Home", features: "Features", pricing: "Pricing", faq: "FAQ",
    startTrial: "Start your trial", requestDemo: "Request a demo", exploreDemo: "Explore live demo",
    signIn: "Sign in", signOut: "Sign out", signUp: "Create account",
    search: "Search", filter: "Filter", add: "Add", edit: "Edit", save: "Save", cancel: "Cancel",
    export: "Export CSV", import: "Import CSV", viewAll: "View all", noResults: "No matching results",
    today: "Today", department: "Department", allDepartments: "All departments", status: "Status", actions: "Actions",
    active: "Active", probation: "Probation", onLeave: "On leave", terminated: "Terminated",
    present: "Present", late: "Late", absent: "Absent", remote: "Remote", dayOff: "Day off",
    pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled",
    draft: "Draft", reviewed: "Reviewed", finalized: "Finalized",
    employeeCount: "Total employees", todayAttendance: "Present today", absences: "Absent today",
    pendingLeave: "Pending leave requests", payrollEstimate: "Monthly payroll estimate",
    attendanceTrend: "Attendance trend", departmentDistribution: "Department distribution", recentRequests: "Recent leave requests",
    quickActions: "Quick actions", addEmployee: "Add employee", recordAttendance: "Record attendance",
    requestLeave: "Request leave", createPayroll: "Create payroll draft",
    payrollDisclaimer: "An internal estimate for payroll preparation only; not tax-compliant payroll or bank payment processing.",
    sampleData: "Illustrative data", liveData: "Saved data", loading: "Loading your workspace…",
    company: "Company", role: "Role", notifications: "Notifications", noNotifications: "No new notifications",
    owner: "Owner", admin: "Admin", manager: "Manager", employee: "Employee",
  },
} as const;

export type MessageKey = keyof (typeof messages)["ar"];

interface I18nValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (key: MessageKey) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ar");
  const dir = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const value = useMemo<I18nValue>(() => ({
    locale,
    dir,
    setLocale,
    toggleLocale: () => setLocale((current) => current === "ar" ? "en" : "ar"),
    t: (key) => messages[locale][key],
  }), [locale, dir]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}

export function localizedName(locale: Locale, english: string, arabic?: string | null) {
  return locale === "ar" && arabic ? arabic : english;
}

export function formatMoney(value: number, currency: string, locale: Locale) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string, locale: Locale, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", options ?? { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}
