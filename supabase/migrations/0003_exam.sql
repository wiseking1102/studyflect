-- 0003 exam attempts. The server owns time, scores and question order.

create type public.attempt_mode as enum ('practice', 'mock', 'diagnostic');
create type public.attempt_status as enum (
  'created', 'active', 'submitting', 'submitted', 'expired', 'abandoned'
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mode public.attempt_mode not null,
  status public.attempt_status not null default 'created',
  template_id uuid references public.exam_templates (id),
  subject_id uuid references public.subject_catalogue (id),
  topic_id uuid references public.topics (id),
  question_count integer not null check (question_count > 0),
  duration_seconds integer not null check (duration_seconds > 0),
  config_snapshot jsonb not null default '{}'::jsonb,
  started_at timestamptz,
  expires_at timestamptz,
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create index attempts_user_id_idx on public.attempts (user_id);
create index attempts_status_idx on public.attempts (status);
create index attempts_expires_at_idx on public.attempts (expires_at)
  where status = 'active';

create table public.attempt_items (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id),
  version_id uuid not null references public.question_versions (id),
  subject_id uuid not null references public.subject_catalogue (id),
  position integer not null,
  flagged boolean not null default false,
  unique (attempt_id, question_id),
  unique (attempt_id, position)
);

create index attempt_items_attempt_id_idx on public.attempt_items (attempt_id);

create table public.attempt_responses (
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id),
  selected_option text check (selected_option in ('A', 'B', 'C', 'D')),
  client_seq bigint not null default 0,
  is_correct boolean,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

create index attempt_responses_attempt_id_idx on public.attempt_responses (attempt_id);

-- Append-only event log. No update or delete policy exists.
create table public.attempt_events (
  id bigint generated always as identity primary key,
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  user_id uuid not null,
  event_type text not null check (
    event_type in ('started', 'answer_saved', 'flagged', 'unflagged', 'submitted', 'expired', 'abandoned')
  ),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index attempt_events_attempt_id_idx on public.attempt_events (attempt_id);
create index attempt_events_user_id_idx on public.attempt_events (user_id);

create table public.attempt_results (
  attempt_id uuid primary key references public.attempts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  correct integer not null,
  wrong integer not null,
  unanswered integer not null,
  total integer not null,
  duration_seconds integer not null,
  per_subject jsonb not null default '[]'::jsonb,
  computed_at timestamptz not null default now()
);

create index attempt_results_user_id_idx on public.attempt_results (user_id);
