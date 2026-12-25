-- Admin console audit history and separately stored recovery contacts.
-- Recovery contacts remain unverified until a dedicated verification flow is enabled.
create table if not exists public.admin_audit_logs (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid not null references auth.users(id) on delete restrict,
 action text not null, entity_type text not null, entity_id text,
 target_user_id uuid references auth.users(id) on delete set null,
 metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index if not exists admin_audit_logs_created_at_idx on public.admin_audit_logs(created_at desc);
create index if not exists admin_audit_logs_target_user_idx on public.admin_audit_logs(target_user_id,created_at desc);
create index if not exists admin_audit_logs_actor_id_idx on public.admin_audit_logs(actor_id,created_at desc);
alter table public.admin_audit_logs enable row level security;
revoke all on public.admin_audit_logs from anon,authenticated;
grant all on public.admin_audit_logs to service_role;
create table if not exists public.user_recovery_contacts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 email text not null, verified_at timestamptz,
 updated_by uuid not null references auth.users(id) on delete restrict,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint user_recovery_contacts_email_format check(position('@' in email)>1)
);
create index if not exists user_recovery_contacts_updated_at_idx on public.user_recovery_contacts(updated_at desc);
create index if not exists user_recovery_contacts_updated_by_idx on public.user_recovery_contacts(updated_by);
alter table public.user_recovery_contacts enable row level security;
revoke all on public.user_recovery_contacts from anon,authenticated;
grant all on public.user_recovery_contacts to service_role;
