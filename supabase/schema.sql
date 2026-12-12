-- ============================================================
-- ACNS Live Exam Portal — Supabase schema
-- Run this ONCE in Supabase → SQL Editor (New query → paste → Run)
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'trainee' check (role in ('admin','trainee')),
  created_at timestamptz default now()
);

-- auto-create profile on signup; admin email gets admin role
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    case when lower(new.email) in ('chan.saraswat@gmail.com') then 'admin' else 'trainee' end
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- exams ----------
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  instructions text default '',
  status text not null default 'draft' check (status in ('draft','live','closed')),
  shuffle boolean default false,
  show_result boolean default false,
  is_current boolean default true,
  live_at timestamptz, closed_at timestamptz,
  created_at timestamptz default now()
);

-- ---------- questions (visible to candidates) ----------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  ord int not null default 0,
  type text not null check (type in ('mcq','written')),
  text text not null,
  options jsonb,            -- array of strings for mcq
  marks numeric not null default 1,
  topic text default ''
);
create index if not exists questions_exam_idx on public.questions(exam_id, ord);

-- ---------- answer keys (ADMIN ONLY) ----------
create table if not exists public.answer_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_option int,
  rubric text
);

-- ---------- attempts ----------
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress','submitted')),
  started_at timestamptz default now(),
  submitted_at timestamptz,
  last_activity timestamptz default now(),
  q_order jsonb,
  auto_closed boolean default false,
  mcq_score numeric, mcq_max numeric, written_score numeric, written_max numeric,
  remarks text, graded_at timestamptz,
  result_published boolean default false,
  unique (exam_id, user_id)
);

create table if not exists public.answers (
  attempt_id uuid references public.attempts(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  value text,               -- option index (as text) for mcq, free text for written
  justification text,       -- "why this option" for mcq
  updated_at timestamptz default now(),
  primary key (attempt_id, question_id)
);

create table if not exists public.grades (
  attempt_id uuid references public.attempts(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  marks numeric, comment text,
  primary key (attempt_id, question_id)
);

create table if not exists public.violations (
  id bigserial primary key,
  attempt_id uuid references public.attempts(id) on delete cascade,
  type text not null, detail text default '',
  at timestamptz default now()
);
create index if not exists violations_attempt_idx on public.violations(attempt_id, at);

create table if not exists public.snapshots (
  id bigserial primary key,
  attempt_id uuid references public.attempts(id) on delete cascade,
  path text not null,
  at timestamptz default now()
);
create index if not exists snapshots_attempt_idx on public.snapshots(attempt_id, at desc);

-- ---------- RLS ----------
alter table public.profiles    enable row level security;
alter table public.exams       enable row level security;
alter table public.questions   enable row level security;
alter table public.answer_keys enable row level security;
alter table public.attempts    enable row level security;
alter table public.answers     enable row level security;
alter table public.grades      enable row level security;
alter table public.violations  enable row level security;
alter table public.snapshots   enable row level security;

-- profiles
drop policy if exists "profiles self or admin read" on public.profiles;
create policy "profiles self or admin read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles admin write" on public.profiles;
create policy "profiles admin write" on public.profiles for update using (public.is_admin());

-- exams: everyone signed-in reads, admin writes
drop policy if exists "exams read" on public.exams;
create policy "exams read" on public.exams for select using (auth.uid() is not null);
drop policy if exists "exams admin all" on public.exams;
create policy "exams admin all" on public.exams for all using (public.is_admin()) with check (public.is_admin());

-- questions
drop policy if exists "questions read" on public.questions;
create policy "questions read" on public.questions for select using (auth.uid() is not null);
drop policy if exists "questions admin all" on public.questions;
create policy "questions admin all" on public.questions for all using (public.is_admin()) with check (public.is_admin());

-- answer keys: admin only
drop policy if exists "keys admin" on public.answer_keys;
create policy "keys admin" on public.answer_keys for all using (public.is_admin()) with check (public.is_admin());

-- attempts
drop policy if exists "attempts own or admin read" on public.attempts;
create policy "attempts own or admin read" on public.attempts for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "attempts own insert" on public.attempts;
create policy "attempts own insert" on public.attempts for insert with check (user_id = auth.uid());
drop policy if exists "attempts own update while open" on public.attempts;
create policy "attempts own update while open" on public.attempts for update
  using (user_id = auth.uid() and status = 'in_progress') with check (user_id = auth.uid());
drop policy if exists "attempts admin all" on public.attempts;
create policy "attempts admin all" on public.attempts for all using (public.is_admin()) with check (public.is_admin());

-- helper: does the attempt belong to me and is it open?
create or replace function public.owns_open_attempt(a uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.attempts where id = a and user_id = auth.uid() and status = 'in_progress');
$$;
create or replace function public.owns_attempt(a uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.attempts where id = a and user_id = auth.uid());
$$;

-- answers
drop policy if exists "answers own read" on public.answers;
create policy "answers own read" on public.answers for select using (public.owns_attempt(attempt_id) or public.is_admin());
drop policy if exists "answers own write" on public.answers;
create policy "answers own write" on public.answers for insert with check (public.owns_open_attempt(attempt_id));
drop policy if exists "answers own update" on public.answers;
create policy "answers own update" on public.answers for update using (public.owns_open_attempt(attempt_id)) with check (public.owns_open_attempt(attempt_id));

-- grades: admin all; candidate reads only when published
drop policy if exists "grades admin" on public.grades;
create policy "grades admin" on public.grades for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "grades published read" on public.grades;
create policy "grades published read" on public.grades for select
  using (exists (select 1 from public.attempts t where t.id = attempt_id and t.user_id = auth.uid() and t.result_published));

-- violations / snapshots: candidate inserts own, admin reads all
drop policy if exists "violations own insert" on public.violations;
create policy "violations own insert" on public.violations for insert with check (public.owns_open_attempt(attempt_id));
drop policy if exists "violations read" on public.violations;
create policy "violations read" on public.violations for select using (public.owns_attempt(attempt_id) or public.is_admin());
drop policy if exists "snapshots own insert" on public.snapshots;
create policy "snapshots own insert" on public.snapshots for insert with check (public.owns_open_attempt(attempt_id));
drop policy if exists "snapshots admin read" on public.snapshots;
create policy "snapshots admin read" on public.snapshots for select using (public.is_admin());

-- ---------- storage bucket for camera frames ----------
insert into storage.buckets (id, name, public) values ('proctor','proctor', false)
  on conflict (id) do nothing;

drop policy if exists "proctor candidate upload" on storage.objects;
create policy "proctor candidate upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'proctor' and public.owns_open_attempt(((storage.foldername(name))[1])::uuid));
drop policy if exists "proctor admin read" on storage.objects;
create policy "proctor admin read" on storage.objects for select to authenticated
  using (bucket_id = 'proctor' and public.is_admin());

-- ---------- realtime ----------
do $$ begin
  alter publication supabase_realtime add table public.attempts;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.violations;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.snapshots;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.answers;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.exams;
exception when duplicate_object then null; end $$;

-- ---------- admin-only scoring helper (MCQ auto score) ----------
create or replace function public.mcq_score(a uuid) returns table(score numeric, max numeric)
language sql stable security definer set search_path = public as $$
  select
    coalesce(sum(case when ans.value is not null and ans.value::int = k.correct_option then q.marks else 0 end),0) as score,
    coalesce(sum(q.marks),0) as max
  from public.attempts t
  join public.questions q on q.exam_id = t.exam_id and q.type = 'mcq'
  left join public.answer_keys k on k.question_id = q.id
  left join public.answers ans on ans.attempt_id = t.id and ans.question_id = q.id
  where t.id = a and public.is_admin();
$$;
