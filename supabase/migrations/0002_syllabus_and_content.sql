-- 0002 syllabus and content.

create table public.exam_boards (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null
);

create table public.exam_cycles (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.exam_boards (id),
  year integer not null,
  starts_on date,
  ends_on date,
  status text not null default 'planned' check (status in ('planned', 'open', 'closed')),
  unique (board_id, year)
);

create table public.subject_catalogue (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.exam_templates (
  id uuid primary key default gen_random_uuid(),
  cycle_id uuid not null references public.exam_cycles (id),
  code text not null unique,
  name text not null,
  duration_seconds integer not null check (duration_seconds > 0),
  question_count integer not null check (question_count > 0),
  options_per_question integer not null default 4 check (options_per_question between 2 and 6),
  config jsonb not null default '{}'::jsonb,
  is_active boolean not null default false,
  is_sample boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create table public.syllabus_versions (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.exam_boards (id),
  cycle_year integer not null,
  label text not null,
  effective_from date,
  is_current boolean not null default false,
  unique (board_id, cycle_year, label)
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subject_catalogue (id),
  syllabus_version_id uuid not null references public.syllabus_versions (id),
  parent_id uuid references public.topics (id),
  code text not null,
  title text not null,
  description text,
  unique (syllabus_version_id, code)
);

create index topics_subject_id_idx on public.topics (subject_id);
create index topics_syllabus_version_id_idx on public.topics (syllabus_version_id);

create table public.user_subjects (
  user_id uuid not null references auth.users (id) on delete cascade,
  subject_id uuid not null references public.subject_catalogue (id),
  created_at timestamptz not null default now(),
  primary key (user_id, subject_id)
);

create index user_subjects_user_id_idx on public.user_subjects (user_id);
create index user_subjects_subject_id_idx on public.user_subjects (subject_id);

create table public.passages (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subject_catalogue (id),
  title text,
  body text not null,
  source_note text,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subject_catalogue (id),
  current_version_id uuid,
  status text not null default 'draft'
    check (status in ('draft', 'in_review', 'approved', 'published', 'retired')),
  is_sample boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create index questions_subject_id_idx on public.questions (subject_id);
create index questions_status_idx on public.questions (status);

create table public.question_versions (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  version_number integer not null default 1,
  stem text not null,
  passage_id uuid references public.passages (id),
  difficulty smallint not null default 3 check (difficulty between 1 and 5),
  explanation text not null,
  revision_task text not null,
  is_sample boolean not null default false,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (question_id, version_number)
);

create index question_versions_question_id_idx on public.question_versions (question_id);

alter table public.questions
  add constraint questions_current_version_fk
  foreign key (current_version_id) references public.question_versions (id);

create table public.question_options (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.question_versions (id) on delete cascade,
  label text not null check (label in ('A', 'B', 'C', 'D')),
  text text not null,
  sort_order integer not null default 0,
  unique (version_id, label)
);

create index question_options_version_id_idx on public.question_options (version_id);

-- Private: correct option and per-option rationale. Never granted to app users.
create table public.answer_keys (
  version_id uuid primary key references public.question_versions (id) on delete cascade,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  rationale_summary text
);

create table public.option_rationales (
  version_id uuid not null references public.question_versions (id) on delete cascade,
  option_label text not null check (option_label in ('A', 'B', 'C', 'D')),
  rationale text not null,
  primary key (version_id, option_label)
);

create table public.question_topics (
  question_id uuid not null references public.questions (id) on delete cascade,
  topic_id uuid not null references public.topics (id),
  is_primary boolean not null default false,
  primary key (question_id, topic_id)
);

create index question_topics_topic_id_idx on public.question_topics (topic_id);

create table public.content_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  publisher text,
  url text,
  note text,
  created_at timestamptz not null default now()
);

-- Rights record. A question version needs one before it can publish.
create table public.rights_records (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.question_versions (id) on delete cascade,
  source_id uuid references public.content_sources (id),
  licence_type text not null check (licence_type in ('original', 'licensed', 'public_domain', 'permission')),
  evidence text,
  valid_until date,
  created_at timestamptz not null default now()
);

create index rights_records_version_id_idx on public.rights_records (version_id);

create table public.content_assets (
  id uuid primary key default gen_random_uuid(),
  version_id uuid references public.question_versions (id) on delete cascade,
  storage_path text not null,
  alt_text text not null,
  width integer,
  height integer,
  created_at timestamptz not null default now()
);

create table public.review_events (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.question_versions (id) on delete cascade,
  reviewer_id uuid references auth.users (id),
  decision text not null check (decision in ('submitted', 'approved', 'changes_requested', 'rejected')),
  note text,
  created_at timestamptz not null default now()
);

create index review_events_version_id_idx on public.review_events (version_id);

create table public.question_reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  reporter_id uuid references auth.users (id) on delete set null,
  reason text not null check (reason in ('wrong_answer', 'typo', 'unclear', 'copyright', 'other')),
  detail text,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

create index question_reports_question_id_idx on public.question_reports (question_id);
