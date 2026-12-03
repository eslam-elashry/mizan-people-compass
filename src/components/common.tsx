import type { ReactNode } from "react";
import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>{description && <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p>}</div>{children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}</div>;
}

export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "info" }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", tone === "neutral" && "bg-secondary text-secondary-foreground", tone === "success" && "bg-success text-success-foreground", tone === "warning" && "bg-warning text-warning-foreground", tone === "danger" && "bg-destructive/10 text-destructive", tone === "info" && "bg-info text-info-foreground")}>{children}</span>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center justify-center px-6 py-14 text-center"><span className="grid size-12 place-items-center rounded-2xl bg-secondary text-secondary-foreground"><Inbox className="size-5" /></span><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function LoadingState() {
  const { t } = useI18n();
  return <div className="grid min-h-[50vh] place-items-center" role="status"><div className="text-center"><LoaderCircle className="mx-auto size-7 animate-spin text-teal" /><p className="mt-3 text-sm text-muted-foreground">{t("loading")}</p></div></div>;
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  const { locale } = useI18n();
  return <div className="surface-card mx-auto my-10 max-w-lg p-8 text-center"><AlertCircle className="mx-auto size-8 text-destructive" /><h2 className="mt-4 text-lg font-semibold">{locale === "ar" ? "تعذر تحميل البيانات" : "We couldn’t load this data"}</h2><p className="mt-2 text-sm text-muted-foreground">{message}</p>{retry && <Button className="mt-5" onClick={retry}>{locale === "ar" ? "حاول مرة أخرى" : "Try again"}</Button>}</div>;
}

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return <label className="grid gap-2 text-sm font-medium text-foreground"><span>{label}</span>{children}{hint && !error && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}{error && <span className="text-xs font-normal text-destructive" role="alert">{error}</span>}</label>;
}
