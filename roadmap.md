# Mizan HR MVP roadmap

## Current increment: logout and recovery repair
- [x] Verify logout from onboarding and a live workspace, including session removal, company-state reset, back, refresh, and another tab.
- [x] Verify invalid-login/recovery error states, recovery request success UI with mocked responses, explicit demo separation, regression tests and preview typecheck.
- [x] Password-reset save failure: auth logs (2026-12-11 12:28 UTC) show HTTP 422 "password is known to be weak"; the reset screen now reports weak/same/expired-session/provider failures separately, with tests.
- [ ] Verify a real password-reset completion and password login with a strong password and a genuine recovery link (needs the owner; email delivery is unverified).
- [x] Remove the owner-approved browser-test company `Agent Test 677d8352` (`574e20b4-0d62-48c4-b9f3-cbdd1a86e5b0`) after verifying creation metadata and dependencies; verify all 10 attributable rows are absent and unrelated totals unchanged.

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
