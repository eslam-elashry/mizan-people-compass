import { createFileRoute } from "@tanstack/react-router";
import { I18nProvider } from "@/lib/i18n";
import { EmployeeAccess } from "@/components/employee-access";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "الموظفون | ميزان HR — Mizan HR" },
    { name: "description", content: "إدارة موظفين ثنائية اللغة ببيانات شركة محفوظة، مع نسخة تجريبية خيالية واضحة. Bilingual employee management with saved company data and an explicit fictional demo." },
    { property: "og:title", content: "Employee Management | Mizan HR — ميزان HR" },
    { property: "og:description", content: "Manage tenant-scoped employee records in Arabic or English, with a clearly labelled fictional demo fallback." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  return <I18nProvider><EmployeeAccess /></I18nProvider>;
}
