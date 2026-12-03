INSERT INTO public.companies (id, name, name_ar, industry, country, timezone, currency, created_by) VALUES
('00000000-0000-4000-8000-000000000001', 'Nile Bloom Trading — Demo', 'نايل بلوم للتجارة — تجريبي', 'Retail', 'EG', 'Africa/Cairo', 'EGP', NULL);
INSERT INTO public.departments (id, company_id, name, name_ar) VALUES
('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000001', 'Operations', 'العمليات'),
('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000001', 'Sales', 'المبيعات'),
('00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000001', 'Finance', 'المالية'),
('00000000-0000-4000-8000-000000000104', '00000000-0000-4000-8000-000000000001', 'People & Culture', 'الموارد البشرية');
INSERT INTO public.employees (id, company_id, department_id, employee_code, full_name, full_name_ar, email, phone, job_title, employment_status, base_salary, allowances, start_date) VALUES
('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101', 'EMP-001', 'Omar Demo', 'عمر تجريبي', 'omar.demo@example.invalid', NULL, 'Operations Manager', 'active', 22000, 2500, '2024-02-01'),
('00000000-0000-4000-8000-000000000202', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000102', 'EMP-002', 'Salma Example', 'سلمى مثال', 'salma.example@example.invalid', NULL, 'Sales Lead', 'active', 18000, 3000, '2024-06-15'),
('00000000-0000-4000-8000-000000000203', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000103', 'EMP-003', 'Karim Sample', 'كريم عينة', 'karim.sample@example.invalid', NULL, 'Accountant', 'active', 15500, 1200, '2025-01-10'),
('00000000-0000-4000-8000-000000000204', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000104', 'EMP-004', 'Mona Placeholder', 'منى تجريبية', 'mona.placeholder@example.invalid', NULL, 'HR Specialist', 'active', 14500, 1000, '2025-03-01'),
('00000000-0000-4000-8000-000000000205', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000102', 'EMP-005', 'Youssef Test', 'يوسف اختبار', 'youssef.test@example.invalid', NULL, 'Sales Executive', 'probation', 10500, 800, '2026-10-01'),
('00000000-0000-4000-8000-000000000206', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101', 'EMP-006', 'Nour Fictional', 'نور افتراضية', 'nour.fictional@example.invalid', NULL, 'Logistics Coordinator', 'active', 12000, 900, '2025-08-20'),
('00000000-0000-4000-8000-000000000207', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101', 'EMP-007', 'Hassan Mock', 'حسن تجريبي', 'hassan.mock@example.invalid', NULL, 'Warehouse Supervisor', 'on_leave', 13500, 1000, '2024-11-05'),
('00000000-0000-4000-8000-000000000208', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000103', 'EMP-008', 'Farida Demo', 'فريدة تجريبية', 'farida.demo@example.invalid', NULL, 'Finance Assistant', 'active', 11000, 700, '2026-01-12');
INSERT INTO public.leave_types (id, company_id, name, name_ar, annual_allowance, is_paid) VALUES
('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000001', 'Annual leave', 'إجازة سنوية', 21, true),
('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000000001', 'Sick leave', 'إجازة مرضية', 14, true),
('00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000001', 'Unpaid leave', 'إجازة بدون أجر', 0, false);
INSERT INTO public.attendance_records (company_id, employee_id, work_date, check_in, check_out, status, notes) VALUES
('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000201', '2026-12-03', '2026-12-03 08:52:00+02', '2026-12-03 17:05:00+02', 'present', 'Fictional demo record'),
('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000202', '2026-12-03', '2026-12-03 09:18:00+02', NULL, 'late', 'Fictional demo record'),
('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000203', '2026-12-03', '2026-12-03 08:58:00+02', NULL, 'present', 'Fictional demo record'),
('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000204', '2026-12-03', '2026-12-03 08:47:00+02', NULL, 'present', 'Fictional demo record'),
('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000205', '2026-12-03', NULL, NULL, 'absent', 'Fictional demo record'),
('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000206', '2026-12-03', '2026-12-03 09:03:00+02', NULL, 'present', 'Fictional demo record'),
('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000207', '2026-12-03', NULL, NULL, 'day_off', 'Approved fictional leave');
INSERT INTO public.leave_requests (id, company_id, employee_id, leave_type_id, start_date, end_date, days, reason, status) VALUES
('00000000-0000-4000-8000-000000000401', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000205', '00000000-0000-4000-8000-000000000301', '2026-12-14', '2026-12-16', 3, 'Fictional family commitment', 'pending'),
('00000000-0000-4000-8000-000000000402', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000206', '00000000-0000-4000-8000-000000000302', '2026-12-07', '2026-12-07', 1, 'Fictional medical appointment', 'pending'),
('00000000-0000-4000-8000-000000000403', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000207', '00000000-0000-4000-8000-000000000301', '2026-12-01', '2026-12-04', 4, 'Fictional annual leave', 'approved');
INSERT INTO public.payroll_periods (id, company_id, period_month, status, notes) VALUES
('00000000-0000-4000-8000-000000000501', '00000000-0000-4000-8000-000000000001', '2026-11-01', 'draft', 'Illustrative estimate only; not tax-compliant payroll.');
INSERT INTO public.payroll_items (company_id, payroll_period_id, employee_id, base_salary, allowances, deductions, unpaid_leave_days, net_estimate)
SELECT '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000501', id, base_salary, allowances, 0, 0, base_salary + allowances
FROM public.employees WHERE company_id = '00000000-0000-4000-8000-000000000001';
INSERT INTO public.audit_logs (company_id, actor_id, action, entity_type, entity_id, details) VALUES
('00000000-0000-4000-8000-000000000001', NULL, 'demo.seeded', 'company', '00000000-0000-4000-8000-000000000001', '{"illustrative":true}'::jsonb);