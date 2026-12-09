# Mizan HR / ميزان HR

Arabic-first, bilingual (AR/EN) HR and workforce management platform for small and medium businesses in Egypt and MENA — for companies of 5–200 employees who currently run HR on Excel, paper and WhatsApp.

## What it covers
- Employee directory: departments, roles, salary basis, employment status
- Attendance: daily records, check-in/check-out, late and absence states
- Leave: types, balances, request and approval workflow
- Payroll preparation: monthly period, allowances, deductions, net estimate, payslip preview
- Employee self-service: profile, attendance summary, leave balances, payslip preview
- Reports with CSV export
- Company settings, roles and permissions
- Arabic RTL by default with an English toggle

## Stack
TanStack Start, React, TypeScript, Supabase (auth + Postgres), Drizzle ORM with SQL migrations, shadcn/ui, Tailwind, Vitest.
## Run locally
bun install
cp .env.example .env    # add your Supabase project values
bun run dev

Migrations are in drizzle/migrations and are applied with drizzle-kit. The seed migration creates a fictional demo company — no real personal data.

## Status
MVP scaffold. Demo data is labelled as demo. Payroll is a preparation and estimate tool, not tax-compliant payroll and not a payment processor. Attendance has no GPS or biometric verification. Row-level security and role enforcement must be reviewed before any production use.

## Roadmap
See roadmap.md.
