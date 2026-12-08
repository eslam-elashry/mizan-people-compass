import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Building2, Check, FlaskConical, Globe2, LogIn, LogOut, Mail, Pencil, Phone, Plus, RefreshCw, Search, Users } from "lucide-react";
import { Brand } from "./brand";
import { EmptyState, ErrorState, Field, LoadingState, StatusBadge } from "./common";
import { useWorkspace } from "./workspace-provider";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { localizedName, useI18n } from "@/lib/i18n";
import { filterDemoEmployees, validateDemoEmployee } from "@/lib/employee-demo";
import { canManageEmployees } from "@/lib/employee-permissions";
import type { CompanyMembership, Employee, EmploymentStatus } from "@/lib/mizan-types";

const copy = {
  ar: {
    description: "فريقك، في مكان واحد. نظرة واضحة على بيانات موظفيك.",
    directory: "دليل الموظفين", people: "موظف", allStatus: "كل الحالات",
    search: "ابحث بالاسم، الوظيفة أو البريد الإلكتروني…", name: "الموظف", job: "المسمى الوظيفي",
    contact: "التواصل", code: "الرقم الوظيفي", fullName: "الاسم الكامل", arabicName: "الاسم بالعربية (اختياري)",
    email: "البريد الإلكتروني", phone: "الهاتف (اختياري)", start: "تاريخ بدء العمل", basis: "أساس الراتب",
    salary: "الراتب الأساسي", allowances: "البدلات", manager: "المدير المباشر (اختياري)", none: "بدون",
    monthly: "شهري", daily: "يومي", hourly: "بالساعة", details: "بيانات الموظف الجديد", editDetails: "تعديل بيانات الموظف",
    demoFormNote: "أضف بيانات خيالية فقط. الحقول الاختيارية موضّحة.",
    liveFormNote: "ينشئ هذا النموذج سجل موظف فقط، ولا يرسل دعوة حساب للموظف.",
    invalid: "أدخل قيمة صحيحة لهذا الحقل.", duplicate: "هذه القيمة مستخدمة لموظف آخر.",
    noDescription: "جرّب اسماً آخر أو امسح عوامل التصفية.", reset: "مسح التصفية", showing: "المعروض", of: "من",
    saved: "تمت إضافة الموظف إلى النسخة التجريبية.", liveSaved: "تم حفظ الموظف في مساحة عمل شركتك.",
    updated: "تم تحديث بيانات الموظف في النسخة التجريبية.", liveUpdated: "تم حفظ تعديلات الموظف في مساحة عمل شركتك.",
    saveError: "تعذر حفظ بيانات الموظف. حاول مرة أخرى.", saving: "جارٍ الحفظ…",
    refresh: "تحديث البيانات", refreshing: "جارٍ تحديث البيانات…", refreshError: "تعذر تحديث البيانات. حاول مرة أخرى.",
    loadError: "تعذر تحميل بيانات مساحة العمل. لم نعرض بيانات تجريبية بدلاً منها.",
    signOutError: "تعذر تسجيل الخروج. حاول مرة أخرى.",
    allEmployees: "جميع الموظفين", activeTeam: "موظفون نشطون", departments: "الأقسام", workspace: "مساحة العمل التجريبية",
    liveWorkspace: "بيانات الشركة المحفوظة", liveNotice: "التعديلات تُحفظ في مساحة عمل شركتك الحالية.",
    readOnly: "صلاحيتك للعرض فقط. يمكن للمالك أو مدير النظام إضافة الموظفين وتعديلهم.",
    optionalDepartment: "القسم (اختياري)", noEmployees: "لا يوجد موظفون بعد",
    noEmployeesDescription: "أضف أول موظف خيالي إلى فريقك.", liveNoEmployeesDescription: "أضف أول موظف إلى مساحة عمل شركتك.",
    footer: "ميزان HR", editEmployee: "تعديل الموظف", openDemo: "فتح النسخة التجريبية",
  },
  en: {
    description: "Your people, in one place. A clear view of every employee.",
    directory: "Employee directory", people: "employees", allStatus: "All statuses",
    search: "Search name, job title or email…", name: "Employee", job: "Job title", contact: "Contact",
    code: "Employee code", fullName: "Full name", arabicName: "Arabic name (optional)", email: "Email",
    phone: "Phone (optional)", start: "Start date", basis: "Salary basis", salary: "Base salary", allowances: "Allowances",
    manager: "Line manager (optional)", none: "None", monthly: "Monthly", daily: "Daily", hourly: "Hourly",
    details: "New employee details", editDetails: "Edit employee details",
    demoFormNote: "Use fictional details only. Optional fields are marked.",
    liveFormNote: "This creates an HR record only; it does not send the employee an account invitation.",
    invalid: "Enter a valid value for this field.", duplicate: "Another employee already uses this value.",
    noDescription: "Try another search or clear your filters.", reset: "Clear filters", showing: "Showing", of: "of",
    saved: "Employee added to the demo workspace.", liveSaved: "Employee saved to your company workspace.",
    updated: "Employee updated in the demo workspace.", liveUpdated: "Employee changes saved to your company workspace.",
    saveError: "Could not save the employee. Please try again.", saving: "Saving…",
    refresh: "Refresh data", refreshing: "Refreshing data…", refreshError: "Could not refresh the data. Please try again.",
    loadError: "We couldn’t load this workspace. Fictional records have not been substituted for your company data.",
    signOutError: "Could not sign out. Please try again.",
    allEmployees: "All employees", activeTeam: "Active employees", departments: "Departments", workspace: "Demo workspace",
    liveWorkspace: "Saved company data", liveNotice: "Changes are saved to your current company workspace.",
    readOnly: "You have read-only access. An owner or admin can add and edit employees.",
    optionalDepartment: "Department (optional)", noEmployees: "No employees yet",
    noEmployeesDescription: "Add your first fictional employee to the team.", liveNoEmployeesDescription: "Add your first employee to this company workspace.",
    footer: "Mizan HR", editEmployee: "Edit employee", openDemo: "Open fictional demo",
  },
};

const statuses: EmploymentStatus[] = ["active", "probation", "on_leave", "terminated"];
const statusKeys = { active: "active", probation: "probation", on_leave: "onLeave", terminated: "terminated" } as const;
const statusTones = { active: "success", probation: "info", on_leave: "warning", terminated: "neutral" } as const;
type Message = "saved" | "updated" | "saveError" | "refreshError" | "signOutError" | null;

function Picker({ label, value, onChange, options, name, defaultValue, dir }: { label: string; value?: string; onChange?: (value: string) => void; options: { value: string; label: string }[]; name?: string; defaultValue?: string; dir: "rtl" | "ltr" }) {
  return <Select dir={dir} {...(value !== undefined ? { value } : {})} {...(onChange ? { onValueChange: onChange } : {})} {...(name ? { name } : {})} {...(defaultValue !== undefined ? { defaultValue } : {})}>
    <SelectTrigger aria-label={label} className="h-10 bg-card shadow-none"><SelectValue /></SelectTrigger>
    <SelectContent>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
  </Select>;
}

interface EmployeeManagementProps {
  companies?: CompanyMembership[];
  activeCompanyId?: string;
  onCompanyChange?: (companyId: string) => void;
  onSignOut?: () => Promise<void>;
  onExitDemo?: () => void;
  onOpenDemo?: () => void;
}

export function EmployeeManagement({ companies, activeCompanyId, onCompanyChange, onSignOut, onExitDemo, onOpenDemo }: EmployeeManagementProps) {
  const { locale, dir, t, toggleLocale } = useI18n();
  const c = copy[locale];
  const { employees, departments, company, role, isDemo, isLoading, isRefreshing, error, actions, refresh } = useWorkspace();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [accountBusy, setAccountBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const canManage = isDemo || canManageEmployees(role);
  const filtered = filterDemoEmployees(employees, search, department, status);
  const departmentOptions = departments.map((item) => ({ value: item.id, label: localizedName(locale, item.name, item.name_ar) }));
  const statusOptions = statuses.map((item) => ({ value: item, label: t(statusKeys[item]) }));
  let nextCode = employees.length + 1;
  while (employees.some((item) => item.employee_code === `EMP-${String(nextCode).padStart(3, "0")}`)) nextCode++;
  const reset = () => { setSearch(""); setDepartment("all"); setStatus("all"); };

  function openAdd() {
    setEditing(null);
    setErrors({});
    setMessage(null);
    setOpen(true);
  }

  function openEdit(employee: Employee) {
    setEditing(employee);
    setErrors({});
    setMessage(null);
    setOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    for (const key of ["department_id", "manager_id"]) if (values[key] === "none") values[key] = "";
    const result = validateDemoEmployee(values, employees, editing?.id);
    setErrors(result.errors);
    if (!result.employee) {
      const field = Object.keys(result.errors)[0];
      if (field) formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
      return;
    }
    setBusy(true);
    try {
      if (editing) await actions.updateEmployee(editing.id, result.employee);
      else await actions.addEmployee(result.employee);
      if (!editing) reset();
      setOpen(false);
      setEditing(null);
      setMessage(editing ? "updated" : "saved");
    } catch {
      setMessage("saveError");
    } finally {
      setBusy(false);
    }
  }

  async function refreshWorkspace() {
    if (isRefreshing) return;
    setMessage(null);
    try {
      await refresh();
    } catch {
      setMessage("refreshError");
    }
  }

  async function signOut() {
    if (!onSignOut || accountBusy) return;
    setAccountBusy(true);
    setMessage(null);
    try {
      await onSignOut();
    } catch {
      setMessage("signOutError");
    } finally {
      setAccountBusy(false);
    }
  }

  function input(name: string, label: string, type = "text", defaultValue = "", optional = false) {
    const error = errors[name];
    return <Field label={label} {...(error ? { error: error === "duplicate" ? c.duplicate : c.invalid } : {})}>
      <Input name={name} aria-label={label} type={type} defaultValue={defaultValue} required={!optional} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} className="h-10 bg-card shadow-none" {...(type === "number" ? { min: 0, max: 100000000, step: "0.01" } : {})} {...(type === "email" || type === "tel" || type === "number" || name === "employee_code" ? { dir: "ltr" as const } : {})} />
      {error && <span className="sr-only" id={`${name}-error`}>{error === "duplicate" ? c.duplicate : c.invalid}</span>}
    </Field>;
  }

  const messageText = message === "saved" ? (isDemo ? c.saved : c.liveSaved)
    : message === "updated" ? (isDemo ? c.updated : c.liveUpdated)
      : message === "saveError" ? c.saveError
        : message === "refreshError" ? c.refreshError
          : message === "signOutError" ? c.signOutError : null;
  const messageIsError = message === "saveError" || message === "refreshError" || message === "signOutError";

  return <div dir={dir} className="min-h-screen bg-background">
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <Brand linked={false} />
        <div className="flex items-center gap-2 sm:gap-3">
          {companies && activeCompanyId && onCompanyChange ? <div className="hidden md:block"><Select value={activeCompanyId} onValueChange={onCompanyChange} dir={dir}>
            <SelectTrigger aria-label={t("company")} className="w-56 bg-card shadow-none"><Building2 /><SelectValue /></SelectTrigger>
            <SelectContent>{companies.map((item) => <SelectItem key={item.id} value={item.id}>{localizedName(locale, item.name, item.name_ar)}</SelectItem>)}</SelectContent>
          </Select></div> : <span className="hidden items-center gap-2 text-sm text-muted-foreground md:flex"><Building2 className="size-4" />{localizedName(locale, company.name, company.name_ar)}</span>}
          {onExitDemo && <Button variant="ghost" onClick={onExitDemo}><LogIn />{t("signIn")}</Button>}
          {onSignOut && <Button variant="ghost" onClick={() => { void signOut(); }} disabled={accountBusy}><LogOut />{t("signOut")}</Button>}
          <Button variant="outline" onClick={toggleLocale} aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}><Globe2 />{t("language")}</Button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      {companies && activeCompanyId && onCompanyChange && <div className="mb-6 md:hidden"><Select value={activeCompanyId} onValueChange={onCompanyChange} dir={dir}>
        <SelectTrigger aria-label={t("company")} className="w-full bg-card shadow-none"><Building2 /><SelectValue /></SelectTrigger>
        <SelectContent>{companies.map((item) => <SelectItem key={item.id} value={item.id}>{localizedName(locale, item.name, item.name_ar)}</SelectItem>)}</SelectContent>
      </Select></div>}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-teal"><span className="size-1.5 rounded-full bg-teal" />{isDemo ? c.workspace : c.liveWorkspace}</div>
          <h1 className="text-3xl font-bold text-foreground">{t("employees")}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{c.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isDemo && <Button variant="outline" className="h-11" onClick={() => { void refreshWorkspace(); }} disabled={isRefreshing || isLoading}><RefreshCw className={isRefreshing ? "animate-spin" : ""} />{isRefreshing ? c.refreshing : c.refresh}</Button>}
          {canManage && <Button className="h-11 px-5" onClick={openAdd} disabled={isLoading || Boolean(error && !company.name)}><Plus />{t("addEmployee")}</Button>}
        </div>
      </div>
      {isLoading ? <LoadingState /> : error && !company.name ? <>
        <ErrorState message={c.loadError} retry={() => { void refreshWorkspace(); }} />
        {onOpenDemo && <div className="flex justify-center"><Button variant="outline" onClick={onOpenDemo}><FlaskConical />{c.openDemo}</Button></div>}
      </> : <>
        <div className="mb-7 grid grid-cols-3 divide-x divide-border border-y border-border py-5 [dir=rtl]:divide-x-reverse">
          {[{ label: c.allEmployees, value: employees.length, icon: Users }, { label: c.activeTeam, value: employees.filter((item) => item.employment_status === "active").length, icon: Check }, { label: c.departments, value: departments.length, icon: Building2 }].map((item) => <div key={item.label} className="flex items-center gap-3 px-3 first:ps-0 sm:px-6"><span className="hidden size-10 items-center justify-center rounded-md bg-secondary text-teal sm:flex"><item.icon className="size-5" /></span><div><p className="text-xs leading-5 text-muted-foreground">{item.label}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{item.value}</p></div></div>)}
        </div>
        <aside className="mb-6 flex items-start gap-3 border-s-2 border-teal bg-secondary/60 px-4 py-3 text-sm leading-6">
          {isDemo ? <FlaskConical className="mt-1 size-4 shrink-0 text-teal" /> : <Check className="mt-1 size-4 shrink-0 text-teal" />}
          <div><span className="font-semibold">{isDemo ? `${t("demo")} · ` : `${t("liveData")} · `}</span><span className="text-muted-foreground">{isDemo ? t("demoNotice") : c.liveNotice}</span></div>
        </aside>
        {!isDemo && !canManage && <p className="mb-6 text-sm text-muted-foreground" role="note">{c.readOnly}</p>}
        {error && <p className="mb-4 text-sm text-destructive" role="alert">{c.refreshError}</p>}
        <div aria-live="polite">{messageText && <p className={`mb-4 text-sm ${messageIsError ? "text-destructive" : "text-teal"}`}>{messageText}</p>}</div>
        <section aria-label={c.directory}>
          <div className="mb-4 flex items-center gap-3"><h2 className="text-base font-semibold">{c.directory}</h2><span className="rounded-md bg-secondary px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{employees.length}</span></div>
          <div className="mb-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_210px_180px]">
            <div className="relative"><Search className="absolute start-3 top-3 size-4 text-muted-foreground" /><Input value={search} onChange={(event) => setSearch(event.target.value)} aria-label={t("search")} placeholder={c.search} className="h-10 bg-card ps-10 shadow-none" /></div>
            <Picker dir={dir} label={t("department")} value={department} onChange={setDepartment} options={[{ value: "all", label: t("allDepartments") }, ...departmentOptions]} />
            <Picker dir={dir} label={t("status")} value={status} onChange={setStatus} options={[{ value: "all", label: c.allStatus }, ...statusOptions]} />
          </div>
          {filtered.length === 0 ? <EmptyState title={employees.length ? t("noResults") : c.noEmployees} description={employees.length ? c.noDescription : (isDemo ? c.noEmployeesDescription : c.liveNoEmployeesDescription)} action={employees.length ? <Button variant="outline" onClick={reset}>{c.reset}</Button> : (canManage ? <Button variant="outline" onClick={openAdd}>{t("addEmployee")}</Button> : undefined)} /> : <>
            <div className="hidden overflow-hidden rounded-md border border-border bg-card md:block"><table className="w-full table-fixed text-start text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground"><tr>{[c.name, c.job, t("department"), t("status"), c.contact, ...(canManage ? [t("actions")] : [])].map((label, index) => <th key={label} className={`px-4 py-3.5 text-start font-medium ${index === 0 ? "w-[23%]" : index === 4 ? "w-[23%]" : ""}`}>{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-border">{filtered.map((employee) => <tr key={employee.id} className="transition-colors hover:bg-muted/40">
                <td className="px-4 py-5"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-secondary font-semibold text-teal" aria-hidden="true">{localizedName(locale, employee.full_name, employee.full_name_ar).split(" ").slice(0, 2).map((part) => part[0]).join("")}</span><div className="min-w-0"><p className="break-words font-medium">{localizedName(locale, employee.full_name, employee.full_name_ar)}</p><p className="mt-1 text-xs text-muted-foreground" dir="ltr">{employee.employee_code}</p></div></div></td>
                <td className="break-words px-4 py-5 text-muted-foreground">{employee.job_title}</td>
                <td className="px-4 py-5">{departmentOptions.find((item) => item.value === employee.department_id)?.label ?? "—"}</td>
                <td className="px-4 py-5"><StatusBadge tone={statusTones[employee.employment_status]}>{t(statusKeys[employee.employment_status])}</StatusBadge></td>
                <td className="px-4 py-5"><Contact email={employee.email} phone={employee.phone} /></td>
                {canManage && <td className="px-4 py-5"><Button variant="ghost" size="icon" onClick={() => openEdit(employee)} aria-label={`${c.editEmployee}: ${localizedName(locale, employee.full_name, employee.full_name_ar)}`}><Pencil /></Button></td>}
              </tr>)}</tbody>
            </table></div>
            <div className="grid gap-3 md:hidden">{filtered.map((employee) => <article key={employee.id} className="rounded-md border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="break-words font-semibold">{localizedName(locale, employee.full_name, employee.full_name_ar)}</h3><p className="mt-1 text-xs text-muted-foreground" dir="ltr">{employee.employee_code}</p></div><StatusBadge tone={statusTones[employee.employment_status]}>{t(statusKeys[employee.employment_status])}</StatusBadge></div>
              <p className="mt-4 text-sm">{employee.job_title}</p><p className="mt-1 text-xs text-muted-foreground">{departmentOptions.find((item) => item.value === employee.department_id)?.label ?? "—"}</p>
              <div className="mt-4 border-t border-border pt-3"><Contact email={employee.email} phone={employee.phone} /></div>
              {canManage && <Button variant="outline" size="sm" className="mt-4" onClick={() => openEdit(employee)}><Pencil />{c.editEmployee}</Button>}
            </article>)}</div>
          </>}
          <p className="mt-4 text-xs text-muted-foreground" role="status">{c.showing} {filtered.length} {c.of} {employees.length} · {c.people}</p>
        </section>
      </>}
      <footer className="mt-10 flex justify-between gap-4 border-t border-border pt-5 text-xs text-muted-foreground"><span>{t("brand")} · {t("tagline")}</span><span>{isDemo ? t("sampleData") : t("liveData")}</span></footer>
    </main>
    <Dialog open={open} onOpenChange={(value) => { if (!busy) { setOpen(value); if (!value) setEditing(null); } }}>
      <DialogContent dir={dir} className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-md p-5 sm:p-6">
        <DialogTitle className="pe-6 text-start">{editing ? c.editDetails : t("addEmployee")}</DialogTitle>
        <DialogDescription className="text-start">{isDemo ? c.demoFormNote : c.liveFormNote}</DialogDescription>
        <form key={editing?.id ?? "new"} ref={formRef} onSubmit={submit} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {input("employee_code", c.code, "text", editing?.employee_code ?? `EMP-${String(nextCode).padStart(3, "0")}`)}
            {input("full_name", c.fullName, "text", editing?.full_name ?? "")}
            {input("full_name_ar", c.arabicName, "text", editing?.full_name_ar ?? "", true)}
            {input("job_title", c.job, "text", editing?.job_title ?? "")}
            {input("email", c.email, "email", editing?.email ?? "")}
            {input("phone", c.phone, "tel", editing?.phone ?? "", true)}
            <Field label={c.optionalDepartment}><Picker dir={dir} label={c.optionalDepartment} name="department_id" defaultValue={editing?.department_id ?? "none"} options={[{ value: "none", label: c.none }, ...departmentOptions]} /></Field>
            <Field label={t("status")}><Picker dir={dir} label={t("status")} name="employment_status" defaultValue={editing?.employment_status ?? "active"} options={statusOptions} /></Field>
            {input("start_date", c.start, "date", editing?.start_date ?? "")}
            <Field label={c.manager}><Picker dir={dir} label={c.manager} name="manager_id" defaultValue={editing?.manager_id ?? "none"} options={[{ value: "none", label: c.none }, ...employees.filter((item) => item.id !== editing?.id).map((item) => ({ value: item.id, label: localizedName(locale, item.full_name, item.full_name_ar) }))]} /></Field>
            <Field label={c.basis}><Picker dir={dir} label={c.basis} name="salary_basis" defaultValue={editing?.salary_basis ?? "monthly"} options={["monthly", "daily", "hourly"].map((value) => ({ value, label: c[value as "monthly" | "daily" | "hourly"] }))} /></Field>
            {input("base_salary", `${c.salary} (${company.currency})`, "number", String(editing?.base_salary ?? ""))}
            {input("allowances", `${c.allowances} (${company.currency})`, "number", String(editing?.allowances ?? 0))}
          </div>
          {message === "saveError" && <p role="alert" className="text-sm text-destructive">{c.saveError}</p>}
          <div className="flex justify-end gap-3 border-t border-border pt-4"><Button variant="outline" type="button" disabled={busy} onClick={() => { setOpen(false); setEditing(null); }}>{t("cancel")}</Button><Button type="submit" disabled={busy}>{editing ? <Pencil /> : <Plus />}{busy ? c.saving : (editing ? t("save") : t("addEmployee"))}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  </div>;
}

function Contact({ email, phone }: { email: string; phone: string | null }) {
  return <div className="space-y-2 text-xs text-muted-foreground">
    {email && <a className="flex min-w-0 items-center gap-2 hover:text-teal" href={`mailto:${email}`}><Mail className="size-3.5 shrink-0" /><span dir="ltr" className="min-w-0 break-all">{email}</span><ArrowUpRight className="size-3 shrink-0" /></a>}
    {phone && <a className="flex items-center gap-2 hover:text-teal" href={`tel:${phone}`}><Phone className="size-3.5 shrink-0" /><span dir="ltr" className="break-all">{phone}</span></a>}
  </div>;
}
