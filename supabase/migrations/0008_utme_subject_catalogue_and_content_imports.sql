-- 0008 UTME subject catalogue and provenance-aware question imports.
-- 0007_complete_utme_subject_catalogue.sql owns migration version 0007.
-- Additive only: preserves existing questions, attempts, users and subject IDs.

alter table public.questions
  add column if not exists external_key text;

create unique index if not exists questions_external_key_uidx
  on public.questions (external_key)
  where external_key is not null;

alter table public.question_versions
  add column if not exists exam_year smallint
    check (exam_year is null or exam_year between 2010 and 2100),
  add column if not exists source_question_number text,
  add column if not exists source_section text,
  add column if not exists import_fingerprint text;

create unique index if not exists question_versions_import_fingerprint_uidx
  on public.question_versions (import_fingerprint)
  where import_fingerprint is not null;

create index if not exists question_versions_exam_year_idx
  on public.question_versions (exam_year)
  where exam_year is not null;

-- JAMB UTME subject catalogue. English remains compulsory; candidates choose
-- three additional subjects according to their intended course and IBASS.
insert into public.subject_catalogue (code, name, sort_order, is_active) values
  ('ENG', 'Use of English', 1, true),
  ('MTH', 'Mathematics', 2, true),
  ('PHY', 'Physics', 3, true),
  ('CHM', 'Chemistry', 4, true),
  ('BIO', 'Biology', 5, true),
  ('AGR', 'Agricultural Science', 6, true),
  ('ARB', 'Arabic', 7, true),
  ('ART', 'Art (Fine Arts)', 8, true),
  ('CRS', 'Christian Religious Studies', 9, true),
  ('COM', 'Commerce', 10, true),
  ('ECO', 'Economics', 11, true),
  ('FRE', 'French', 12, true),
  ('GEO', 'Geography', 13, true),
  ('GOV', 'Government', 14, true),
  ('HAU', 'Hausa', 15, true),
  ('HIS', 'History', 16, true),
  ('HEC', 'Home Economics', 17, true),
  ('IGB', 'Igbo', 18, true),
  ('IRS', 'Islamic Studies', 19, true),
  ('LIT', 'Literature in English', 20, true),
  ('MUS', 'Music', 21, true),
  ('PHE', 'Physical and Health Education', 22, true),
  ('ACC', 'Principles of Accounts', 23, true),
  ('CSC', 'Computer Studies', 24, true),
  ('YOR', 'Yoruba', 25, true)
on conflict (code) do update
set name = excluded.name,
    sort_order = excluded.sort_order,
    is_active = true;

-- Keep an auditable record for each reviewed/imported content batch.
create table if not exists public.content_import_batches (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references public.content_sources (id),
  manifest jsonb not null default '{}'::jsonb,
  status text not null default 'started'
    check (status in ('started', 'completed', 'failed')),
  imported_count integer not null default 0 check (imported_count >= 0),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table public.content_import_batches enable row level security;
revoke all on public.content_import_batches from anon, authenticated;
grant all on public.content_import_batches to service_role;

create index if not exists content_import_batches_created_at_idx
  on public.content_import_batches (created_at desc);

-- Official syllabus reference only. This record is not a licence to republish
-- JAMB examination questions or third-party past-question compilations.
do $$
begin
  if not exists (
    select 1 from public.content_sources
    where url = 'https://ibass.jamb.gov.ng/e-syllabus'
  ) then
    insert into public.content_sources (title, author, publisher, url, note)
    values (
      'JAMB IBASS e-Syllabus portal',
      'Joint Admissions and Matriculation Board',
      'JAMB',
      'https://ibass.jamb.gov.ng/e-syllabus',
      'Official syllabus reference. Verify the active syllabus edition and record it on each content batch. Syllabus availability does not grant rights to reproduce past examination questions.'
    );
  end if;
end $$;


-- Explicitly distinguish authentic historical questions from original practice.
alter table public.question_versions
  add column if not exists content_type text not null default 'original_practice'
    check (content_type in ('original_practice', 'past_question', 'licensed_practice'));

alter table public.rights_records
  add column if not exists rights_holder text,
  add column if not exists licence_url text;
