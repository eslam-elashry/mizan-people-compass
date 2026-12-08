import { createFileRoute } from "@tanstack/react-router";
import { PasswordReset } from "@/components/password-reset";
import { I18nProvider } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "استعادة كلمة المرور | ميزان HR — Mizan HR" },
    { name: "description", content: "استعادة آمنة لكلمة مرور حساب ميزان HR. Secure password recovery for your Mizan HR account." },
    { property: "og:title", content: "Password recovery | Mizan HR" },
    { property: "og:description", content: "Choose a new password using your account recovery link." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  return <I18nProvider><PasswordReset /></I18nProvider>;
}
