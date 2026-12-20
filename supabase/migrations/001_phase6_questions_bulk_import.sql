-- PREPAMIC Phase 6 Database Migration: Unified Question Bank + CSV Bulk Import
-- Run this migration in your Supabase SQL Editor AFTER connecting Phase 5 Supabase Auth.
-- Preserves clean normalized structure for both Manual Entry and CSV Bulk Import.

create extension if not exists pgcrypto;

-- 1. Profiles table (role-based access control for RLS)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper: returns true only when the authenticated caller has role = 'admin'
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 2. Categories, Subjects, Chapters
create table if not exists public.categories (
  id text primary key,
  name text not null,
  short_label text not null default '',
  description text not null default '',
  icon text not null default 'book-open',
  theme text not null default 'purple',
  highlights text not null default '',
  is_active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subjects (
  category_id text not null references public.categories (id) on delete restrict,
  id text not null,
  name text not null,
  description text not null default '',
  icon text not null default 'atom',
  is_active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (category_id, id)
);

create table if not exists public.chapters (
  id text primary key,
  category_id text not null references public.categories (id) on delete restrict,
  subject_id text not null,
  name text not null,
  chapter_number integer not null default 1,
  description text not null default '',
  difficulty text not null default 'Standard' check (difficulty in ('Foundation', 'Standard', 'Exam Focus')),
  is_active boolean not null default true,
  display_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, subject_id) references public.subjects (category_id, id) on delete restrict
);

-- 3. Unified Questions table (Manual Entry + CSV Bulk Import share this exact table)
create table if not exists public.questions (
  id text primary key default ('q_' || encode(gen_random_bytes(8), 'hex')),
  category_id text not null references public.categories (id) on delete restrict,
  subject_id text not null,
  chapter_id text not null references public.chapters (id) on delete restrict,
  question_text text not null check (char_length(trim(question_text)) > 0),
  question_image_url text check (
    question_image_url is null
    or question_image_url ~* '^https?://'
  ),
  image_caption text,
  option_a text not null check (char_length(trim(option_a)) > 0),
  option_b text not null check (char_length(trim(option_b)) > 0),
  option_c text not null check (char_length(trim(option_c)) > 0),
  option_d text not null check (char_length(trim(option_d)) > 0),
  correct_answer text not null check (correct_answer in ('A', 'B', 'C', 'D')),
  explanation text,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  marks numeric(6,2) not null default 1 check (marks > 0 and marks <= 100),
  negative_marks numeric(6,2) not null default 0 check (negative_marks >= 0 and negative_marks <= 100),
  is_active boolean not null default true,
  created_source text not null default 'manual' check (created_source in ('manual', 'csv')),
  question_fingerprint text generated always as (
    lower(category_id) || '||' ||
    lower(subject_id) || '||' ||
    lower(chapter_id) || '||' ||
    lower(regexp_replace(trim(question_text), '\s+', ' ', 'g'))
  ) stored,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (category_id, subject_id) references public.subjects (category_id, id) on delete restrict
);

create index if not exists idx_questions_taxonomy on public.questions (category_id, subject_id, chapter_id);
create index if not exists idx_questions_active on public.questions (is_active) where is_active = true;
create index if not exists idx_questions_fingerprint on public.questions (question_fingerprint);
create index if not exists idx_questions_created_source on public.questions (created_source);

-- Optional: uncomment below if you want PostgreSQL to strictly forbid duplicate questions:
-- create unique index if not exists uq_questions_fingerprint on public.questions (question_fingerprint);

-- 4. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.questions enable row level security;

-- Profiles policies
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own non-role fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- Taxonomy read policies (active items for everyone; all items for admins)
create policy "Public read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Admin write categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read active subjects"
  on public.subjects for select
  using (is_active = true or public.is_admin());

create policy "Admin write subjects"
  on public.subjects for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read active chapters"
  on public.chapters for select
  using (is_active = true or public.is_admin());

create policy "Admin write chapters"
  on public.chapters for all
  using (public.is_admin())
  with check (public.is_admin());

-- Questions policies (only admins can create, bulk import, edit, or delete)
create policy "Public read active questions"
  on public.questions for select
  using (is_active = true or public.is_admin());

create policy "Admin insert questions"
  on public.questions for insert
  with check (public.is_admin());

create policy "Admin update questions"
  on public.questions for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin delete questions"
  on public.questions for delete
  using (public.is_admin());

-- 5. Transactional Batch Import RPC (called by Admin frontend or Edge Function)
create or replace function public.bulk_import_questions(
  p_rows jsonb,
  p_skip_duplicates boolean default true
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_row jsonb;
  v_imported integer := 0;
  v_skipped integer := 0;
  v_failed jsonb := '[]'::jsonb;
  v_fp text;
  v_cat text;
  v_sub text;
  v_ch text;
  v_text text;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin role required to bulk import questions.';
  end if;

  if jsonb_typeof(p_rows) <> 'array' then
    raise exception 'Invalid payload: expected JSON array of question rows.';
  end if;

  for v_row in select * from jsonb_array_elements(p_rows)
  loop
    begin
      v_cat := trim(coalesce(v_row->>'category_id', ''));
      v_sub := trim(coalesce(v_row->>'subject_id', ''));
      v_ch := trim(coalesce(v_row->>'chapter_id', ''));
      v_text := trim(coalesce(v_row->>'question_text', ''));

      v_fp := lower(v_cat) || '||' || lower(v_sub) || '||' || lower(v_ch) || '||' ||
              lower(regexp_replace(v_text, '\s+', ' ', 'g'));

      if p_skip_duplicates and exists (
        select 1 from public.questions q where q.question_fingerprint = v_fp
      ) then
        v_skipped := v_skipped + 1;
        continue;
      end if;

      insert into public.questions (
        category_id,
        subject_id,
        chapter_id,
        question_text,
        question_image_url,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_answer,
        explanation,
        difficulty,
        marks,
        negative_marks,
        is_active,
        created_source,
        created_by
      ) values (
        v_cat,
        v_sub,
        v_ch,
        v_text,
        nullif(trim(coalesce(v_row->>'question_image_url', '')), ''),
        trim(coalesce(v_row->>'option_a', '')),
        trim(coalesce(v_row->>'option_b', '')),
        trim(coalesce(v_row->>'option_c', '')),
        trim(coalesce(v_row->>'option_d', '')),
        upper(trim(coalesce(v_row->>'correct_answer', ''))),
        nullif(trim(coalesce(v_row->>'explanation', '')), ''),
        lower(coalesce(nullif(trim(v_row->>'difficulty'), ''), 'medium')),
        coalesce((v_row->>'marks')::numeric, 1),
        coalesce((v_row->>'negative_marks')::numeric, 0),
        coalesce((v_row->>'is_active')::boolean, true),
        'csv',
        auth.uid()
      );

      v_imported := v_imported + 1;
    exception when others then
      v_failed := v_failed || jsonb_build_array(
        jsonb_build_object(
          'row_number', coalesce(v_row->>'row_number', ''),
          'question_text', left(coalesce(v_row->>'question_text', ''), 120),
          'reason', SQLERRM
        )
      );
    end;
  end loop;

  return jsonb_build_object(
    'imported_count', v_imported,
    'skipped_duplicates', v_skipped,
    'failed_rows', v_failed
  );
end;
$$;
