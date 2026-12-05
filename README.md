# Mizan People Compass

Build a polished, production-minded MVP SaaS called "Mizan HR" (ميزان HR), an Arabic-first, bilingual HR and workforce management platform for small and medium businesses in Egypt and the wider MENA region. The commercial goal is to validate a recurring-revenue product; do not claim or imply guaranteed revenue.

TARGET CUSTOMER & POSITIONING
- Businesses with 5–200 employees that currently manage HR in Excel, paper, or WhatsApp.
- Core promise: manage employee records, attendance, leave, payroll preparation, deductions, and employee self-service in one simple dashboard.
- Arabic RTL is the default language with a clear English toggle. Responsive desktop/tablet/mobile UI.
- Modern trustworthy B2B visual design: deep navy/indigo, teal accents, warm off-white surfaces, clean typography, excellent spacing, clear charts and tables. Avoid generic template look.

MVP PRODUCT AREAS
1. Public marketing website: clear headline, product benefits, feature sections, pricing, FAQ, CTA to start trial/request demo. Use realistic but clearly illustrative sample metrics, no fabricated customer logos/testimonials.
2. Authentication and onboarding: sign-in/sign-up screens; company setup wizard (company name, industry, country, timezone, currency, work week, admin profile). If backend/auth isn't available yet, create complete UI and clearly mark integrations requiring setup.
3. Main app shell: sidebar navigation, top bar, company switcher/profile, notification center, language toggle, responsive layout.
4. Dashboard: employee count, today's attendance, absences, pending leave requests, payroll estimate, attendance trend and department distribution using sample/demo data clearly labelled.
5. Employee directory: searchable/filterable employee table, add/edit employee forms, employee profile with personal/work details, department, role, manager, employment status, salary basis and start date. Include CSV import/export UI.
6. Attendance: daily attendance table, check-in/check-out, late/absence status, monthly attendance view, filters, manual correction flow, and clear audit trail UI. Do not imply GPS/biometric verification unless actually implemented.
7. Leave management: leave types and balances, employee leave request form, manager approve/reject workflow, calendar/list views, status history.
8. Payroll preparation: monthly payroll period, base salary, allowances, deductions, unpaid leave and net estimate, payslip preview/export UI. Clearly state MVP payroll is an estimate/preparation tool, not tax-compliant payroll or bank payment processing.
9. Employee self-service: personal profile, attendance summary, leave balances, submit leave request, view payslip preview. Role-based screens.
10. Reports: headcount, attendance, leave, payroll summary; date and department filters; export CSV.
11. Settings: company profile, departments, job titles, leave policies, work schedule, roles/permissions, currency and language.

DATA & IMPLEMENTATION
- Use Lovable's default full-stack TypeScript stack and its supported backend/database/auth capabilities if available. Design a sensible relational schema for companies, users, memberships, employees, departments, attendance_records, leave_types, leave_requests, payroll_periods, payroll_items, and audit_logs.
- Enforce tenant isolation: all company-owned data must be scoped to the authenticated user's company; never expose one company's records to another. Add role-aware access patterns (owner/admin/manager/employee). If database/RLS setup is supported, implement policies; otherwise clearly identify what remains before production.
- Use realistic demo seed data for a sample company with departments and employees; label demo data. Never use real personal data.
- Build reusable components, loading/empty/error states, form validation, accessible controls, and sensible navigation.
- Prioritize a coherent working MVP over superficial breadth. Make key flows interactive: add employee, edit employee, record attendance, request/approve leave, create payroll estimate, switch language, and filter reports.
- Include a clear demo mode if auth/backend configuration is incomplete; do not pretend data persistence or security works if it does not.
- Include setup notes in the project for required environment variables, auth, database migrations/RLS, email, and production checks.
- Do not integrate paid services or initiate purchases. Do not publish the app automatically.
- First deliver the complete MVP scaffold and core screens, then summarize what works, what is demo-only, and the exact next steps to make it production-ready.

Brand: Mizan HR / ميزان HR. Tagline: "HR, made clear." / "إدارة موظفينك ببساطة."

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bffbb69a-8e19-47c7-9d30-920bc69fcf23).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
