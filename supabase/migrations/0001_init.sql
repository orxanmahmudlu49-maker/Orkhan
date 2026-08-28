-- Azersun Performance Portal - Initial Schema
-- Roles: employee, manager, second_manager, hrbp, admin

create type user_role as enum ('employee', 'manager', 'second_manager', 'hrbp', 'admin');
create type form_status as enum ('not_started', 'in_progress', 'pending_manager', 'pending_hrbp', 'pending_signature', 'completed');
create type objective_status as enum ('not_started', 'in_progress', 'completed', 'cancelled');

-- ============ USERS ============
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  employee_id text unique,
  first_name text not null,
  last_name text not null,
  email text unique not null,
  title text,
  department text,
  location text,
  business_phone text,
  address_line1 text,
  city text,
  role user_role not null default 'employee',
  manager_id uuid references users(id),
  second_manager_id uuid references users(id),
  hrbp_id uuid references users(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_users_manager on users(manager_id);
create index idx_users_department on users(department);

-- ============ PERFORMANCE FORM TEMPLATES ============
create table form_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  review_year int not null,
  self_weight numeric(5,2) not null default 0,
  department_weight numeric(5,2) not null default 0,
  sustainability_weight numeric(5,2) not null default 0,
  competency_weight numeric(5,2) not null default 0,
  is_active boolean not null default true,
  created_by uuid references users(id),
  created_at timestamptz not null default now()
);

-- ============ PERFORMANCE FORMS (instances) ============
create table performance_forms (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references form_templates(id),
  subject_user_id uuid not null references users(id),
  manager_id uuid references users(id),
  second_manager_id uuid references users(id),
  hrbp_id uuid references users(id),
  status form_status not null default 'not_started',
  review_start_date date,
  review_due_date date,
  form_end_date date,
  final_score numeric(5,2),
  employee_signed_at timestamptz,
  manager_signed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_forms_subject on performance_forms(subject_user_id);
create index idx_forms_status on performance_forms(status);

-- ============ OBJECTIVES (goals) ============
create table objectives (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references performance_forms(id) on delete cascade,
  category text not null, -- Self / Department / Sustainability (Company)
  sub_category text,
  objective_name text not null,
  metric text,
  weight numeric(5,2) not null default 0,
  start_date date,
  due_date date,
  status objective_status not null default 'not_started',
  measure text, -- e.g. Number, %, kg
  goal_baseline numeric,
  achievement_actual numeric,
  score int, -- 1-4 per Azersun scale
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_objectives_form on objectives(form_id);

-- Achievement level scale used across all objectives (fixed 4-point Azersun scale)
create table achievement_levels (
  id uuid primary key default gen_random_uuid(),
  objective_id uuid not null references objectives(id) on delete cascade,
  score int not null check (score between 1 and 4),
  label text not null, -- Below Expectation / Need to Develop / Meet Expectation / Exceed Expectation
  description text,
  unique(objective_id, score)
);

-- ============ COMPETENCIES ============
create table competencies (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references performance_forms(id) on delete cascade,
  name text not null,
  description text,
  weight numeric(5,2) not null default 0,
  subject_comment text,
  manager_comment text,
  score int check (score between 1 and 4),
  created_at timestamptz not null default now()
);

create index idx_competencies_form on competencies(form_id);

-- ============ FORM COMMENTS ============
create table form_comments (
  form_id uuid primary key references performance_forms(id) on delete cascade,
  employee_comment text,
  first_manager_comment text,
  hrbp_comment text,
  second_manager_comment text,
  updated_at timestamptz not null default now()
);

-- ============ SIGNATURES ============
create table signatures (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references performance_forms(id) on delete cascade,
  signer_id uuid not null references users(id),
  signer_role user_role not null,
  evaluation_score numeric(5,2),
  note text,
  signed_at timestamptz not null default now()
);

create index idx_signatures_form on signatures(form_id);

-- ============ FORM ROUTE HISTORY (audit trail for routing/approval) ============
create table form_route_history (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references performance_forms(id) on delete cascade,
  from_status form_status,
  to_status form_status not null,
  actor_id uuid references users(id),
  note text,
  created_at timestamptz not null default now()
);

-- ============ ROW LEVEL SECURITY ============
alter table users enable row level security;
alter table performance_forms enable row level security;
alter table objectives enable row level security;
alter table competencies enable row level security;
alter table form_comments enable row level security;
alter table signatures enable row level security;
alter table form_route_history enable row level security;

-- Helper: get current user's role/id is done via auth.uid() joined to users table in policies below.

-- USERS: everyone can read active users (needed for org chart/search); only admin/hrbp can write.
create policy "users_select_all_authenticated" on users
  for select using (auth.role() = 'authenticated');

create policy "users_update_self_or_admin" on users
  for update using (
    auth.uid() = id
    or exists (select 1 from users u where u.id = auth.uid() and u.role in ('admin','hrbp'))
  );

-- PERFORMANCE_FORMS: subject, their manager chain, hrbp, admin can see.
create policy "forms_select" on performance_forms
  for select using (
    subject_user_id = auth.uid()
    or manager_id = auth.uid()
    or second_manager_id = auth.uid()
    or hrbp_id = auth.uid()
    or exists (select 1 from users u where u.id = auth.uid() and u.role = 'admin')
  );

create policy "forms_update" on performance_forms
  for update using (
    subject_user_id = auth.uid()
    or manager_id = auth.uid()
    or second_manager_id = auth.uid()
    or hrbp_id = auth.uid()
    or exists (select 1 from users u where u.id = auth.uid() and u.role = 'admin')
  );

create policy "forms_insert_admin_hrbp" on performance_forms
  for insert with check (
    exists (select 1 from users u where u.id = auth.uid() and u.role in ('admin','hrbp'))
  );

-- OBJECTIVES / COMPETENCIES / COMMENTS / SIGNATURES: inherit access via parent form
create policy "objectives_all" on objectives
  for all using (
    exists (
      select 1 from performance_forms f
      where f.id = objectives.form_id
      and (f.subject_user_id = auth.uid() or f.manager_id = auth.uid() or f.second_manager_id = auth.uid() or f.hrbp_id = auth.uid()
           or exists (select 1 from users u where u.id = auth.uid() and u.role = 'admin'))
    )
  );

create policy "competencies_all" on competencies
  for all using (
    exists (
      select 1 from performance_forms f
      where f.id = competencies.form_id
      and (f.subject_user_id = auth.uid() or f.manager_id = auth.uid() or f.second_manager_id = auth.uid() or f.hrbp_id = auth.uid()
           or exists (select 1 from users u where u.id = auth.uid() and u.role = 'admin'))
    )
  );

create policy "form_comments_all" on form_comments
  for all using (
    exists (
      select 1 from performance_forms f
      where f.id = form_comments.form_id
      and (f.subject_user_id = auth.uid() or f.manager_id = auth.uid() or f.second_manager_id = auth.uid() or f.hrbp_id = auth.uid()
           or exists (select 1 from users u where u.id = auth.uid() and u.role = 'admin'))
    )
  );

create policy "signatures_all" on signatures
  for all using (
    exists (
      select 1 from performance_forms f
      where f.id = signatures.form_id
      and (f.subject_user_id = auth.uid() or f.manager_id = auth.uid() or f.second_manager_id = auth.uid() or f.hrbp_id = auth.uid()
           or exists (select 1 from users u where u.id = auth.uid() and u.role = 'admin'))
    )
  );

create policy "route_history_select" on form_route_history
  for select using (
    exists (
      select 1 from performance_forms f
      where f.id = form_route_history.form_id
      and (f.subject_user_id = auth.uid() or f.manager_id = auth.uid() or f.second_manager_id = auth.uid() or f.hrbp_id = auth.uid()
           or exists (select 1 from users u where u.id = auth.uid() and u.role = 'admin'))
    )
  );
