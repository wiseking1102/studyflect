-- 0004 learning loop: bookmarks, revision items, mastery and recommendations.

create table public.bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create index bookmarks_user_id_idx on public.bookmarks (user_id);

create table public.revision_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  topic_id uuid references public.topics (id),
  source_attempt_id uuid references public.attempts (id) on delete set null,
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now(),
  done_at timestamptz,
  unique (user_id, question_id)
);

create index revision_items_user_id_idx on public.revision_items (user_id, status);
create index revision_items_topic_id_idx on public.revision_items (topic_id);

create table public.topic_mastery (
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id uuid not null references public.topics (id) on delete cascade,
  correct_count integer not null default 0,
  wrong_count integer not null default 0,
  last_seen_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create table public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  topic_id uuid references public.topics (id) on delete cascade,
  kind text not null check (kind in ('practice_topic', 'review_mistakes', 'take_mock', 'diagnostic')),
  reason text not null,
  priority integer not null default 100,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

create index recommendations_user_id_idx on public.recommendations (user_id, priority);
