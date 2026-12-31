-- Admin-editable site settings and Paystack payments. Both are server-only:
-- RLS is on with no policy, so only the secret key can read or write them.
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reference text not null unique,
  amount_kobo integer not null check (amount_kobo > 0),
  access_days integer not null check (access_days > 0),
  status text not null default 'pending' check (status in ('pending','paid','failed')),
  paid_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists payments_user_idx on public.payments (user_id, status, expires_at);
alter table public.site_settings enable row level security;
alter table public.payments enable row level security;
revoke all on public.site_settings, public.payments from anon, authenticated;
