import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Building2, FlaskConical, Globe2, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getMyCompanies, setupCompany } from "@/lib/workspace.functions";
import { useI18n } from "@/lib/i18n";
import { readStoredCompanyId, resolveCompanySelection, storeCompanyId } from "@/lib/access-flow";
import { endAuthenticatedSession } from "@/lib/auth-state";
import { Brand } from "./brand";
import { ErrorState, Field, LoadingState } from "./common";
import { DemoWorkspaceProvider, LiveWorkspaceProvider } from "./workspace-provider";
import { EmployeeManagement } from "./employee-management";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

const accessCopy = {
  ar: {
    welcome: "أدخل إلى مساحة عمل شركتك",
    signInDescription: "سجّل الدخول للوصول إلى سجلات الموظفين المحفوظة.",
    signUpDescription: "أنشئ حسابك ثم جهّز مساحة عمل شركتك.",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    passwordHint: "8 أحرف على الأقل",
    recoveryTitle: "استعادة كلمة المرور",
    recoveryDescription: "أدخل بريدك الإلكتروني وسنرسل لك رابطاً لاختيار كلمة مرور جديدة.",
    forgotPassword: "نسيت كلمة المرور؟",
    sendRecovery: "إرسال رابط الاستعادة",
    recoverySentTitle: "تحقق من بريدك الإلكتروني",
    recoverySentBody: "تم قبول طلب الاستعادة. إذا كان الحساب موجوداً، فتحقق من بريدك ومجلد الرسائل غير المرغوب فيها. لا يمكننا تأكيد وصول الرسالة هنا.",
    signIn: "تسجيل الدخول",
    signUp: "إنشاء حساب",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب بالفعل؟",
    working: "يرجى الانتظار…",
    authError: "تعذر إكمال الطلب. راجع البيانات وحاول مرة أخرى.",
    confirmTitle: "تحقق من بريدك الإلكتروني",
    confirmBody: "أرسلنا رابط تأكيد. افتح الرابط ثم عد لتسجيل الدخول.",
    backToSignIn: "العودة لتسجيل الدخول",
    demo: "فتح النسخة التجريبية بدلاً من ذلك",
    demoNote: "النسخة التجريبية تعرض بيانات خيالية فقط ولا تحفظ التعديلات.",
    connectionError: "تعذر الاتصال ببيانات شركتك. يمكنك المحاولة مرة أخرى أو فتح النسخة التجريبية بوضوح.",
    notConfigured: "إعداد بيانات الشركة غير متاح حالياً. يمكنك استكشاف النسخة التجريبية ببيانات خيالية.",
    setupTitle: "جهّز مساحة عمل شركتك",
    setupDescription: "أنشئ شركتك الأولى لتبدأ بسجلات موظفين حقيقية ومحفوظة.",
    companyName: "اسم الشركة",
    companyNameAr: "اسم الشركة بالعربية (اختياري)",
    industry: "القطاع",
    adminName: "اسم مسؤول الحساب",
    country: "الدولة",
    currency: "العملة",
    timezone: "المنطقة الزمنية",
    workWeek: "أيام العمل الأسبوعية",
    workdayStart: "بداية يوم العمل",
    workdayEnd: "نهاية يوم العمل",
    createCompany: "إنشاء الشركة",
    creating: "جارٍ إنشاء الشركة…",
    setupError: "تعذر إنشاء الشركة. راجع البيانات وحاول مرة أخرى.",
    signOut: "تسجيل الخروج",
    signOutError: "تعذر تسجيل الخروج. حاول مرة أخرى.",
  },
  en: {
    welcome: "Open your company workspace",
    signInDescription: "Sign in to access your saved employee records.",
    signUpDescription: "Create your account, then set up your company workspace.",
    fullName: "Full name",
    email: "Email address",
    password: "Password",
    passwordHint: "At least 8 characters",
    recoveryTitle: "Recover your password",
    recoveryDescription: "Enter your email and we’ll send you a link to choose a new password.",
    forgotPassword: "Forgot your password?",
    sendRecovery: "Send recovery link",
    recoverySentTitle: "Check your email",
    recoverySentBody: "Your recovery request was accepted. If the account exists, check your inbox and spam folder. We cannot confirm delivery here.",
    signIn: "Sign in",
    signUp: "Create account",
    noAccount: "Don’t have an account?",
    haveAccount: "Already have an account?",
    working: "Please wait…",
    authError: "We couldn’t complete that request. Check your details and try again.",
    confirmTitle: "Check your email",
    confirmBody: "We sent you a confirmation link. Open it, then return to sign in.",
    backToSignIn: "Back to sign in",
    demo: "Open the demo instead",
    demoNote: "The demo uses fictional records only and does not save changes.",
    connectionError: "We couldn’t connect to your company data. Try again or explicitly open the fictional demo.",
    notConfigured: "The company data connection is not configured. You can explore the clearly labelled fictional demo.",
    setupTitle: "Set up your company workspace",
    setupDescription: "Create your first company to start with real, saved employee records.",
    companyName: "Company name",
    companyNameAr: "Company name in Arabic (optional)",
    industry: "Industry",
    adminName: "Account administrator name",
    country: "Country",
    currency: "Currency",
    timezone: "Timezone",
    workWeek: "Weekly working days",
    workdayStart: "Workday starts",
    workdayEnd: "Workday ends",
    createCompany: "Create company",
    creating: "Creating company…",
    setupError: "We couldn’t create the company. Check the details and try again.",
    signOut: "Sign out",
    signOutError: "Could not sign out. Please try again.",
  },
} as const;

export function AccessShell({ children, accountAction }: { children: ReactNode; accountAction?: ReactNode }) {
  const { dir, locale, toggleLocale, t } = useI18n();
  return <div dir={dir} className="min-h-screen bg-background">
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <Brand linked={false} />
        <div className="flex items-center gap-2">
          {accountAction}
          <Button variant="outline" onClick={toggleLocale} aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}><Globe2 />{t("language")}</Button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">{children}</main>
  </div>;
}

function DemoFallback({ onOpenDemo, message, retry }: { onOpenDemo: () => void; message: string; retry?: () => void }) {
  const { t } = useI18n();
  const c = accessCopy[useI18n().locale];
  return <AccessShell><ErrorState message={message} {...(retry ? { retry } : {})} />
    <div className="flex justify-center"><Button variant="outline" onClick={onOpenDemo}><FlaskConical />{c.demo}</Button></div>
    <p className="mt-4 text-center text-xs text-muted-foreground">{t("demoNotice")}</p>
  </AccessShell>;
}

function AuthPanel({ onOpenDemo }: { onOpenDemo: () => void }) {
  const { locale } = useI18n();
  const c = accessCopy[locale];
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"signIn" | "signUp" | "recovery">("signIn");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [notice, setNotice] = useState<"confirm" | "recoverySent" | null>(null);

  function changeMode(nextMode: typeof mode) {
    setMode(nextMode);
    setError(false);
    setNotice(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(false);
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    try {
      if (mode === "recovery") {
        const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (recoveryError) throw recoveryError;
        setNotice("recoverySent");
        return;
      }

      let user;
      if (mode === "signUp") {
        const fullName = String(values.get("fullName") ?? "").trim();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setNotice("confirm");
          return;
        }
        user = data.user;
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        user = data.user;
      }
      queryClient.setQueryData(["auth-user"], user);
      await queryClient.invalidateQueries({ queryKey: ["my-companies"] });
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const title = mode === "recovery" ? c.recoveryTitle : c.welcome;
  const description = mode === "recovery" ? c.recoveryDescription : mode === "signIn" ? c.signInDescription : c.signUpDescription;
  const submitLabel = mode === "recovery" ? c.sendRecovery : c[mode];

  return <AccessShell><section className="mx-auto max-w-md rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
    {notice ? <div className="text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-teal"><Building2 className="size-5" /></span>
      <h1 className="mt-5 text-2xl font-bold">{notice === "confirm" ? c.confirmTitle : c.recoverySentTitle}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{notice === "confirm" ? c.confirmBody : c.recoverySentBody}</p>
      <Button className="mt-6" onClick={() => changeMode("signIn")}>{c.backToSignIn}</Button>
    </div> : <>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        {mode === "signUp" && <Field label={c.fullName}><Input name="fullName" autoComplete="name" required minLength={2} maxLength={120} /></Field>}
        <Field label={c.email}><Input name="email" type="email" autoComplete="email" required dir="ltr" /></Field>
        {mode !== "recovery" && <Field label={c.password} {...(mode === "signUp" ? { hint: c.passwordHint } : {})}><Input name="password" aria-label={c.password} type="password" autoComplete={mode === "signIn" ? "current-password" : "new-password"} required minLength={mode === "signUp" ? 8 : 1} dir="ltr" /></Field>}
        {error && <p role="alert" className="text-sm text-destructive">{c.authError}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? c.working : submitLabel}</Button>
      </form>
      {mode === "signIn" && <button type="button" className="mt-4 w-full text-center text-sm font-medium text-teal hover:underline" onClick={() => changeMode("recovery")}>{c.forgotPassword}</button>}
      <button type="button" className="mt-5 w-full text-center text-sm font-medium text-teal hover:underline" onClick={() => changeMode(mode === "signIn" ? "signUp" : "signIn")}>
        {mode === "signIn" ? `${c.noAccount} ${c.signUp}` : `${c.haveAccount} ${c.signIn}`}
      </button>
      <div className="mt-6 border-t border-border pt-5 text-center">
        <Button variant="outline" onClick={onOpenDemo}><FlaskConical />{c.demo}</Button>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{c.demoNote}</p>
      </div>
    </>}
  </section></AccessShell>;
}

const workDays = [
  { value: "Sunday", ar: "الأحد", en: "Sunday" },
  { value: "Monday", ar: "الاثنين", en: "Monday" },
  { value: "Tuesday", ar: "الثلاثاء", en: "Tuesday" },
  { value: "Wednesday", ar: "الأربعاء", en: "Wednesday" },
  { value: "Thursday", ar: "الخميس", en: "Thursday" },
  { value: "Friday", ar: "الجمعة", en: "Friday" },
  { value: "Saturday", ar: "السبت", en: "Saturday" },
] as const;

function CompanySetup({ onCreated }: { onCreated: (companyId: string) => Promise<void> }) {
  const { locale } = useI18n();
  const c = accessCopy[locale];
  const setup = useServerFn(setupCompany);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [selectedDays, setSelectedDays] = useState<Array<(typeof workDays)[number]["value"]>>(["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!selectedDays.length) {
      setError(true);
      return;
    }
    setBusy(true);
    setError(false);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const result = await setup({ data: {
        name: String(values["name"] ?? ""),
        name_ar: String(values["name_ar"] ?? ""),
        industry: String(values["industry"] ?? ""),
        country: String(values["country"] ?? "EG"),
        timezone: String(values["timezone"] ?? "Africa/Cairo"),
        currency: String(values["currency"] ?? "EGP"),
        work_week: selectedDays,
        workday_start: String(values["workday_start"] ?? "09:00"),
        workday_end: String(values["workday_end"] ?? "17:00"),
        admin_name: String(values["admin_name"] ?? ""),
      } });
      await onCreated(result.companyId);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return <section className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
    <h1 className="text-2xl font-bold">{c.setupTitle}</h1>
    <p className="mt-2 text-sm leading-6 text-muted-foreground">{c.setupDescription}</p>
    <form className="mt-6 space-y-5" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={c.companyName}><Input name="name" required minLength={2} maxLength={120} /></Field>
        <Field label={c.companyNameAr}><Input name="name_ar" maxLength={120} /></Field>
        <Field label={c.industry}><Input name="industry" required minLength={2} maxLength={80} /></Field>
        <Field label={c.adminName}><Input name="admin_name" required minLength={2} maxLength={120} /></Field>
        <Field label={c.country}><Select name="country" defaultValue="EG"><SelectTrigger aria-label={c.country}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="EG">Egypt · مصر</SelectItem><SelectItem value="SA">Saudi Arabia · السعودية</SelectItem><SelectItem value="AE">United Arab Emirates · الإمارات</SelectItem></SelectContent></Select></Field>
        <Field label={c.currency}><Select name="currency" defaultValue="EGP"><SelectTrigger aria-label={c.currency}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="EGP">EGP · ج.م</SelectItem><SelectItem value="SAR">SAR · ر.س</SelectItem><SelectItem value="AED">AED · د.إ</SelectItem></SelectContent></Select></Field>
        <Field label={c.timezone}><Select name="timezone" defaultValue="Africa/Cairo"><SelectTrigger aria-label={c.timezone}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Africa/Cairo">Cairo · القاهرة</SelectItem><SelectItem value="Asia/Riyadh">Riyadh · الرياض</SelectItem><SelectItem value="Asia/Dubai">Dubai · دبي</SelectItem></SelectContent></Select></Field>
        <Field label={c.workdayStart}><Input name="workday_start" type="time" defaultValue="09:00" required /></Field>
        <Field label={c.workdayEnd}><Input name="workday_end" type="time" defaultValue="17:00" required /></Field>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">{c.workWeek}</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{workDays.map((day) => <label key={day.value} className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={selectedDays.includes(day.value)} onChange={() => { setSelectedDays((current) => current.includes(day.value) ? current.filter((item) => item !== day.value) : [...current, day.value]); setError(false); }} />{day[locale]}</label>)}</div>
      </fieldset>
      {error && <p role="alert" className="text-sm text-destructive">{c.setupError}</p>}
      <Button type="submit" disabled={busy}>{busy ? c.creating : c.createCompany}</Button>
    </form>
  </section>;
}

function AuthenticatedEntry({ userId, onOpenDemo }: { userId: string; onOpenDemo: () => void }) {
  const { locale } = useI18n();
  const c = accessCopy[locale];
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const companiesQuery = useQuery({ queryKey: ["my-companies", userId], queryFn: () => getMyCompanies(), retry: 1 });

  useEffect(() => {
    const companies = companiesQuery.data ?? [];
    if (!companies.length) return;
    setCompanyId((current) => resolveCompanySelection(current ?? readStoredCompanyId(userId), companies));
  }, [companiesQuery.data, userId]);

  function selectCompany(id: string) {
    setCompanyId(id);
    storeCompanyId(userId, id);
  }

  async function signOut() {
    await endAuthenticatedSession(queryClient, userId, () => supabase.auth.signOut());
    setCompanyId(null);
    await navigate({ to: "/", replace: true });
  }

  async function signOutFromSetup() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutFailed(false);
    try { await signOut(); }
    catch { setSignOutFailed(true); }
    finally { setSigningOut(false); }
  }

  if (companiesQuery.isLoading) return <AccessShell><LoadingState /></AccessShell>;
  if (companiesQuery.error) return <DemoFallback onOpenDemo={onOpenDemo} message={c.connectionError} retry={() => { void companiesQuery.refetch(); }} />;
  const companies = companiesQuery.data ?? [];
  if (!companies.length) return <AccessShell accountAction={<Button variant="ghost" disabled={signingOut} onClick={() => { void signOutFromSetup(); }}><LogOut />{c.signOut}</Button>}>
    {signOutFailed && <p role="alert" className="mb-4 text-center text-sm text-destructive">{c.signOutError}</p>}
    <CompanySetup onCreated={async (id) => {
    const result = await companiesQuery.refetch();
    if (result.error) throw result.error;
    selectCompany(id);
  }} /></AccessShell>;
  const activeCompanyId = resolveCompanySelection(companyId, companies)!;
  return <LiveWorkspaceProvider companyId={activeCompanyId}>
    <EmployeeManagement companies={companies} activeCompanyId={activeCompanyId} onCompanyChange={selectCompany} onSignOut={signOut} onOpenDemo={onOpenDemo} />
  </LiveWorkspaceProvider>;
}

function AuthenticatedRoot({ onOpenDemo }: { onOpenDemo: () => void }) {
  const { locale } = useI18n();
  const c = accessCopy[locale];
  const authQuery = useQuery({
    queryKey: ["auth-user"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        if (error.name === "AuthSessionMissingError" || error.status === 401) return null;
        throw error;
      }
      return data.user;
    },
    retry: false,
  });
  if (authQuery.isLoading) return <AccessShell><LoadingState /></AccessShell>;
  if (authQuery.error) return <DemoFallback onOpenDemo={onOpenDemo} message={c.connectionError} retry={() => { void authQuery.refetch(); }} />;
  if (!authQuery.data) return <AuthPanel onOpenDemo={onOpenDemo} />;
  return <AuthenticatedEntry key={authQuery.data.id} userId={authQuery.data.id} onOpenDemo={onOpenDemo} />;
}

export function EmployeeAccess() {
  const { locale } = useI18n();
  const c = accessCopy[locale];
  const [demoRequested, setDemoRequested] = useState(false);
  const configured = Boolean(import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);
  if (demoRequested) return <DemoWorkspaceProvider><EmployeeManagement onExitDemo={() => setDemoRequested(false)} /></DemoWorkspaceProvider>;
  if (!configured) return <DemoFallback onOpenDemo={() => setDemoRequested(true)} message={c.notConfigured} />;
  return <AuthenticatedRoot onOpenDemo={() => setDemoRequested(true)} />;
}
