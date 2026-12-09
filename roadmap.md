# Mizan HR MVP roadmap

## Current increment: logout and recovery repair
- [x] Verify logout from onboarding and a live workspace, including session removal, company-state reset, back, refresh, and another tab.
- [x] Verify invalid-login/recovery error states, recovery request success UI with mocked responses, explicit demo separation, regression tests and preview typecheck.
- [ ] Verify actual password-reset completion and successful password login: provider password update returned HTTP 500; auth logs report request panics. Requires provider health and a genuine recovery link; email delivery is unverified.
- [ ] Remove the fictional company created by this turn's browser check, using its exact ID saved in `/tmp/browser/mizan-auth-repair/created-company.json`.

## Existing account and company access
- [x] Replace the default demo flow with email authentication, company setup, and tenant-scoped employee records.
- [x] Add employee editing, role-aware controls, and safe loading, empty, error, and refresh states.
- [x] Keep fictional data available only through an explicit demo fallback.
- [ ] Connect password recovery and the public reset-password page without weakening session handling.
- [ ] Persist and validate the selected company per signed-in user; complete onboarding schedule inputs.
- [ ] Add same-company validation to attendance and leave writes and prevent false success on missing review/settings rows.
- [ ] Verify validation, permissions, real sign-in/onboarding/create/edit/refresh flows, and preview health; commit this increment.

- [ ] Build the bilingual Arabic-first design system, public marketing site, and reusable app shell.
- [ ] Implement authentication, password recovery, onboarding, and the tenant-scoped database schema with RLS.
- [ ] Build shared dashboard, employee, attendance, leave, payroll, self-service, reports, and settings screens.
- [ ] Connect real company workflows to Lovable Cloud and provide a clearly labelled in-memory demo mode.
- [ ] Add setup notes and focused business-rule tests.
- [ ] Verify the main flows in browser, check build logs, and commit the completed work.
