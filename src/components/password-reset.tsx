import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { isRecoveryHash } from "@/lib/access-flow";
import { classifyPasswordUpdateError, clearRecoveryRequest, hasRecoveryRequest, markRecoveryRequested } from "@/lib/auth-state";
import { useI18n } from "@/lib/i18n";
import { AccessShell } from "./employee-access";
import { Field, LoadingState } from "./common";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const resetCopy = {
  ar: {
    title: "اختر كلمة مرور جديدة",
    description: "استخدم رابط الاستعادة الذي وصلك بالبريد، ثم أدخل كلمة مرور جديدة.",
    password: "كلمة المرور الجديدة",
    confirm: "تأكيد كلمة المرور",
    hint: "8 أحرف على الأقل، وتجنب كلمات المرور الشائعة",
    submit: "حفظ كلمة المرور الجديدة",
    saving: "جارٍ حفظ كلمة المرور…",
    mismatch: "كلمتا المرور غير متطابقتين.",
    weak: "كلمة المرور هذه شائعة وسهلة التخمين. اختر كلمة مرور مختلفة وأقوى.",
    same: "كلمة المرور الجديدة يجب أن تختلف عن كلمة المرور الحالية.",
    session: "انتهت صلاحية جلسة الاستعادة. اطلب رابطاً جديداً من صفحة تسجيل الدخول.",
    provider: "تعذر تحديث كلمة المرور الآن. لم يتم حفظ أي تغيير؛ حاول مرة أخرى بعد قليل.",
    invalidTitle: "رابط الاستعادة غير صالح",
    invalidBody: "اطلب رابط استعادة جديداً من صفحة تسجيل الدخول.",
    back: "العودة لتسجيل الدخول",
    successTitle: "تم تحديث كلمة المرور",
    successBody: "يمكنك الآن فتح مساحة عمل شركتك بجلستك الحالية.",
    open: "فتح مساحة العمل",
  },
  en: {
    title: "Choose a new password",
    description: "Use the recovery link from your email, then enter a new password.",
    password: "New password",
    confirm: "Confirm password",
    hint: "At least 8 characters; avoid common passwords",
    submit: "Save new password",
    saving: "Saving your password…",
    mismatch: "The passwords do not match.",
    weak: "This password is common and easy to guess. Choose a different, stronger password.",
    same: "Your new password must be different from your current password.",
    session: "Your recovery session has expired. Request a new link from the sign-in page.",
    provider: "We couldn’t update your password right now. Nothing was saved; try again shortly.",
    invalidTitle: "This recovery link isn’t valid",
    invalidBody: "Request a new recovery link from the sign-in page.",
    back: "Back to sign in",
    successTitle: "Password updated",
    successBody: "You can now open your company workspace with your current session.",
    open: "Open workspace",
  },
} as const;

export function PasswordReset() {
  const { locale, dir } = useI18n();
  const c = resetCopy[locale];
  const navigate = useNavigate();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid" | "success">("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function verifyRecoverySession() {
      if (isRecoveryHash(window.location.hash)) markRecoveryRequested();
      try {
        const { data, error: sessionError } = await supabase.auth.getUser();
        if (active) setStatus(sessionError || !data.user || !hasRecoveryRequest() ? "invalid" : "ready");
      } catch {
        if (active) setStatus("invalid");
      }
    }
    void verifyRecoverySession();
    return () => { active = false; clearRecoveryRequest(); };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password") ?? "");
    if (password !== String(values.get("confirmPassword") ?? "")) {
      setError(c.mismatch);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      clearRecoveryRequest();
      window.history.replaceState(null, "", window.location.pathname);
      setStatus("success");
    } catch (updateFailure) {
      setError(c[classifyPasswordUpdateError(updateFailure)]);
    } finally {
      setBusy(false);
    }
  }

  if (status === "checking") return <AccessShell><LoadingState /></AccessShell>;

  return <AccessShell><section dir={dir} className="mx-auto max-w-md rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8">
    {status === "invalid" ? <div className="text-center">
      <KeyRound className="mx-auto size-8 text-teal" />
      <h1 className="mt-5 text-2xl font-bold">{c.invalidTitle}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{c.invalidBody}</p>
      <Button className="mt-6" onClick={() => { void navigate({ to: "/" }); }}>{c.back}</Button>
    </div> : status === "success" ? <div className="text-center">
      <CheckCircle2 className="mx-auto size-9 text-teal" />
      <h1 className="mt-5 text-2xl font-bold">{c.successTitle}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{c.successBody}</p>
      <Button className="mt-6" onClick={() => { void navigate({ to: "/" }); }}>{c.open}</Button>
    </div> : <>
      <h1 className="text-2xl font-bold">{c.title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{c.description}</p>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <Field label={c.password} hint={c.hint}><Input name="password" aria-label={c.password} type="password" autoComplete="new-password" required minLength={8} dir="ltr" /></Field>
        <Field label={c.confirm}><Input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} dir="ltr" /></Field>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? c.saving : c.submit}</Button>
      </form>
    </>}
  </section></AccessShell>;
}
