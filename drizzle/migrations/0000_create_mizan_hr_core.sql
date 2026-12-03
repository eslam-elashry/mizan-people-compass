CREATE TYPE public.app_role AS ENUM ('owner', 'admin', 'manager', 'employee');
CREATE TYPE public.employment_status AS ENUM ('active', 'on_leave', 'probation', 'terminated');
CREATE TYPE public.attendance_status AS ENUM ('present', 'late', 'absent', 'remote', 'day_off');
CREATE TYPE public.leave_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
CREATE TYPE public.payroll_status AS ENUM ('draft', 'reviewed', 'finalized');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '', avatar_url text,
  preferred_language text NOT NULL DEFAULT 'ar' CHECK (preferred_language IN ('ar', 'en')),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, name_ar text,
  industry text NOT NULL DEFAULT '', country text NOT NULL DEFAULT 'EG',
  timezone text NOT NULL DEFAULT 'Africa/Cairo', currency text NOT NULL DEFAULT 'EGP',
  work_week text[] NOT NULL DEFAULT ARRAY['Sunday','Monday','Tuesday','Wednesday','Thursday'],
  workday_start time NOT NULL DEFAULT '09:00', workday_end time NOT NULL DEFAULT '17:00',
  created_by uuid, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;
GRANT ALL ON public.companies TO service_role;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (company_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memberships TO authenticated;
GRANT ALL ON public.memberships TO service_role;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name text NOT NULL, name_ar text, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.departments TO authenticated;
GRANT ALL ON public.departments TO service_role;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  manager_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  employee_code text NOT NULL, full_name text NOT NULL, full_name_ar text,
  email text NOT NULL, phone text, job_title text NOT NULL,
  employment_status public.employment_status NOT NULL DEFAULT 'active',
  salary_basis text NOT NULL DEFAULT 'monthly' CHECK (salary_basis IN ('monthly', 'daily', 'hourly')),
  base_salary numeric(12,2) NOT NULL DEFAULT 0 CHECK (base_salary >= 0),
  allowances numeric(12,2) NOT NULL DEFAULT 0 CHECK (allowances >= 0),
  start_date date NOT NULL,
  national_id_last_four text CHECK (national_id_last_four IS NULL OR national_id_last_four ~ '^[0-9]{4}$'),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, employee_code), UNIQUE (company_id, email)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.employees TO authenticated;
GRANT ALL ON public.employees TO service_role;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  work_date date NOT NULL, check_in timestamptz, check_out timestamptz,
  status public.attendance_status NOT NULL DEFAULT 'present', notes text,
  corrected_by uuid, correction_reason text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (employee_id, work_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance_records TO authenticated;
GRANT ALL ON public.attendance_records TO service_role;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.leave_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name text NOT NULL, name_ar text,
  annual_allowance numeric(5,2) NOT NULL DEFAULT 0 CHECK (annual_allowance >= 0),
  is_paid boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leave_types TO authenticated;
GRANT ALL ON public.leave_types TO service_role;
ALTER TABLE public.leave_types ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  leave_type_id uuid NOT NULL REFERENCES public.leave_types(id) ON DELETE RESTRICT,
  start_date date NOT NULL, end_date date NOT NULL,
  days numeric(5,2) NOT NULL CHECK (days > 0), reason text,
  status public.leave_status NOT NULL DEFAULT 'pending',
  reviewed_by uuid, reviewed_at timestamptz, review_note text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leave_requests TO authenticated;
GRANT ALL ON public.leave_requests TO service_role;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.payroll_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  period_month date NOT NULL, status public.payroll_status NOT NULL DEFAULT 'draft',
  notes text, created_by uuid, created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE (company_id, period_month)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payroll_periods TO authenticated;
GRANT ALL ON public.payroll_periods TO service_role;
ALTER TABLE public.payroll_periods ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.payroll_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  payroll_period_id uuid NOT NULL REFERENCES public.payroll_periods(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
  base_salary numeric(12,2) NOT NULL DEFAULT 0, allowances numeric(12,2) NOT NULL DEFAULT 0,
  deductions numeric(12,2) NOT NULL DEFAULT 0, unpaid_leave_days numeric(5,2) NOT NULL DEFAULT 0,
  net_estimate numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (payroll_period_id, employee_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payroll_items TO authenticated;
GRANT ALL ON public.payroll_items TO service_role;
ALTER TABLE public.payroll_items ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  actor_id uuid, action text NOT NULL, entity_type text NOT NULL, entity_id uuid,
  details jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX memberships_user_company_idx ON public.memberships (user_id, company_id);
CREATE INDEX memberships_company_idx ON public.memberships (company_id);
CREATE INDEX user_roles_user_company_idx ON public.user_roles (user_id, company_id);
CREATE INDEX user_roles_company_idx ON public.user_roles (company_id);
CREATE INDEX departments_company_idx ON public.departments (company_id);
CREATE INDEX employees_company_idx ON public.employees (company_id);
CREATE INDEX employees_user_idx ON public.employees (user_id);
CREATE INDEX employees_department_idx ON public.employees (department_id);
CREATE INDEX employees_manager_idx ON public.employees (manager_id);
CREATE INDEX attendance_company_date_idx ON public.attendance_records (company_id, work_date DESC);
CREATE INDEX attendance_employee_date_idx ON public.attendance_records (employee_id, work_date DESC);
CREATE INDEX leave_requests_company_status_idx ON public.leave_requests (company_id, status);
CREATE INDEX leave_requests_employee_idx ON public.leave_requests (employee_id);
CREATE INDEX leave_requests_type_idx ON public.leave_requests (leave_type_id);
CREATE INDEX payroll_periods_company_month_idx ON public.payroll_periods (company_id, period_month DESC);
CREATE INDEX payroll_items_company_idx ON public.payroll_items (company_id);
CREATE INDEX payroll_items_period_idx ON public.payroll_items (payroll_period_id);
CREATE INDEX payroll_items_employee_idx ON public.payroll_items (employee_id);
CREATE INDEX audit_logs_company_created_idx ON public.audit_logs (company_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.user_company_ids()
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT company_id FROM public.memberships WHERE user_id = (select auth.uid()) AND status = 'active';
$$;
REVOKE EXECUTE ON FUNCTION public.user_company_ids() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.user_company_ids() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_company_role(_company_id uuid, _roles public.app_role[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE company_id = _company_id AND user_id = (select auth.uid()) AND role = ANY(_roles));
$$;
REVOKE EXECUTE ON FUNCTION public.has_company_role(uuid, public.app_role[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_company_role(uuid, public.app_role[]) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_employee_self(_employee_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.employees WHERE id = _employee_id AND user_id = (select auth.uid()));
$$;
REVOKE EXECUTE ON FUNCTION public.is_employee_self(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_employee_self(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_company(_name text, _name_ar text, _industry text, _country text, _timezone text, _currency text, _work_week text[], _workday_start time, _workday_end time, _admin_name text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _company_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF length(trim(_name)) < 2 OR length(trim(_name)) > 120 THEN RAISE EXCEPTION 'Invalid company name'; END IF;
  IF length(trim(_admin_name)) < 2 OR length(trim(_admin_name)) > 120 THEN RAISE EXCEPTION 'Invalid administrator name'; END IF;
  INSERT INTO public.companies (name, name_ar, industry, country, timezone, currency, work_week, workday_start, workday_end, created_by)
  VALUES (trim(_name), nullif(trim(_name_ar), ''), left(_industry, 80), _country, _timezone, _currency, _work_week, _workday_start, _workday_end, auth.uid()) RETURNING id INTO _company_id;
  INSERT INTO public.memberships (company_id, user_id) VALUES (_company_id, auth.uid());
  INSERT INTO public.user_roles (company_id, user_id, role) VALUES (_company_id, auth.uid(), 'owner');
  UPDATE public.profiles SET full_name = trim(_admin_name), updated_at = now() WHERE id = auth.uid();
  INSERT INTO public.departments (company_id, name, name_ar) VALUES (_company_id, 'Operations', 'العمليات'), (_company_id, 'People & Culture', 'الموارد البشرية');
  INSERT INTO public.leave_types (company_id, name, name_ar, annual_allowance, is_paid) VALUES
    (_company_id, 'Annual leave', 'إجازة سنوية', 21, true), (_company_id, 'Sick leave', 'إجازة مرضية', 14, true), (_company_id, 'Unpaid leave', 'إجازة بدون أجر', 0, false);
  INSERT INTO public.audit_logs (company_id, actor_id, action, entity_type, entity_id, details) VALUES (_company_id, auth.uid(), 'company.created', 'company', _company_id, jsonb_build_object('name', trim(_name)));
  RETURN _company_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_company(text, text, text, text, text, text, text[], time, time, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_company(text, text, text, text, text, text, text[], time, time, text) TO authenticated, service_role;

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (select auth.uid()));
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));
CREATE POLICY "Members can view their companies" ON public.companies FOR SELECT TO authenticated USING (id IN (select public.user_company_ids()));
CREATE POLICY "Users can create their own company" ON public.companies FOR INSERT TO authenticated WITH CHECK (created_by = (select auth.uid()));
CREATE POLICY "Admins can update their company" ON public.companies FOR UPDATE TO authenticated USING ((select public.has_company_role(id, ARRAY['owner','admin']::public.app_role[]))) WITH CHECK ((select public.has_company_role(id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Owners can delete their company" ON public.companies FOR DELETE TO authenticated USING ((select public.has_company_role(id, ARRAY['owner']::public.app_role[])));
CREATE POLICY "Members can view company memberships" ON public.memberships FOR SELECT TO authenticated USING (company_id IN (select public.user_company_ids()));
CREATE POLICY "Admins can add memberships" ON public.memberships FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can update memberships" ON public.memberships FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can remove memberships" ON public.memberships FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Members can view company roles" ON public.user_roles FOR SELECT TO authenticated USING (company_id IN (select public.user_company_ids()));
CREATE POLICY "Admins can assign roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Owners can update roles" ON public.user_roles FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner']::public.app_role[])));
CREATE POLICY "Owners can remove roles" ON public.user_roles FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner']::public.app_role[])));
CREATE POLICY "Members can view departments" ON public.departments FOR SELECT TO authenticated USING (company_id IN (select public.user_company_ids()));
CREATE POLICY "Admins can add departments" ON public.departments FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can update departments" ON public.departments FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can delete departments" ON public.departments FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Managers and employees can view permitted employees" ON public.employees FOR SELECT TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[])) OR user_id = (select auth.uid()));
CREATE POLICY "Admins can add employees" ON public.employees FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can update employees" ON public.employees FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can delete employees" ON public.employees FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Managers and employees can view permitted attendance" ON public.attendance_records FOR SELECT TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[])) OR (select public.is_employee_self(employee_id)));
CREATE POLICY "Managers can record attendance" ON public.attendance_records FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[])));
CREATE POLICY "Managers can correct attendance" ON public.attendance_records FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[])));
CREATE POLICY "Admins can delete attendance" ON public.attendance_records FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Members can view leave types" ON public.leave_types FOR SELECT TO authenticated USING (company_id IN (select public.user_company_ids()));
CREATE POLICY "Admins can add leave types" ON public.leave_types FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can update leave types" ON public.leave_types FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can delete leave types" ON public.leave_types FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Managers and employees can view permitted leave" ON public.leave_requests FOR SELECT TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[])) OR (select public.is_employee_self(employee_id)));
CREATE POLICY "Employees and admins can request leave" ON public.leave_requests FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])) OR ((select public.is_employee_self(employee_id)) AND status = 'pending'));
CREATE POLICY "Managers can review leave" ON public.leave_requests FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[])));
CREATE POLICY "Admins can delete leave requests" ON public.leave_requests FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can view payroll periods" ON public.payroll_periods FOR SELECT TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can create payroll periods" ON public.payroll_periods FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can update payroll periods" ON public.payroll_periods FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can delete payroll periods" ON public.payroll_periods FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can view payroll items" ON public.payroll_items FOR SELECT TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can create payroll items" ON public.payroll_items FOR INSERT TO authenticated WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can update payroll items" ON public.payroll_items FOR UPDATE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[]))) WITH CHECK ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Admins can delete payroll items" ON public.payroll_items FOR DELETE TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin']::public.app_role[])));
CREATE POLICY "Managers can view audit logs" ON public.audit_logs FOR SELECT TO authenticated USING ((select public.has_company_role(company_id, ARRAY['owner','admin','manager']::public.app_role[])));
CREATE POLICY "Members can record their own actions" ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (actor_id = (select auth.uid()) AND company_id IN (select public.user_company_ids()));