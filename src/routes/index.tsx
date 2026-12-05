import { createFileRoute } from "@tanstack/react-router";
import { I18nProvider } from "@/lib/i18n";
import { DemoWorkspaceProvider } from "@/components/workspace-provider";
import { EmployeeManagement } from "@/components/employee-management";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "الموظفون | ميزان HR — Mizan HR" },
    { name: "description", content: "دليل موظفين تجريبي ثنائي اللغة من ميزان HR. Fictional employee management demo with temporary changes." },
    { property: "og:title", content: "Employee Management | Mizan HR — ميزان HR" },
    { property: "og:description", content: "Explore the Arabic-first Mizan HR employee directory with clearly labelled fictional data." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return <I18nProvider><DemoWorkspaceProvider><EmployeeManagement /></DemoWorkspaceProvider></I18nProvider>;
}
