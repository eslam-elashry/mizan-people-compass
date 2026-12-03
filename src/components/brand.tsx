import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary text-primary-foreground", className)} aria-hidden="true">
      <svg viewBox="0 0 40 40" className="size-8" fill="none">
        <path d="M20 7v24M10 13h20M12 13l-6 10h12l-6-10ZM28 13l-6 10h12l-6-10Z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 32h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Brand({ inverse = false, linked = true }: { inverse?: boolean; linked?: boolean }) {
  const { locale } = useI18n();
  const content = <span className="flex items-center gap-3"><BrandMark /><span className={cn("leading-none", inverse ? "text-navy-foreground" : "text-foreground")}><span className="block text-lg font-bold">{locale === "ar" ? "ميزان" : "Mizan"} <span className="font-medium">HR</span></span><span className={cn("mt-1 block text-[10px] tracking-wide", inverse ? "text-sidebar-foreground" : "text-muted-foreground")}>{locale === "ar" ? "وضوح. توازن. نمو." : "Clarity for every workday"}</span></span></span>;
  return linked ? <Link to="/" aria-label={locale === "ar" ? "ميزان HR — الرئيسية" : "Mizan HR — Home"}>{content}</Link> : content;
}
