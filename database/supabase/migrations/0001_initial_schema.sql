-- WhatsApp AI Scheduler — Initial Core Schema (9 Core Tables + RLS)
-- Aligned with SRS.md Section 5.1 and PRD.md Section 10 & 13.3

create extension if not exists "pgcrypto";

-- Helper to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. profiles (1:1 with auth.users, includes settings JSONB for MVP simplicity)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  whatsapp_number text unique,
  whatsapp_verified_at timestamptz,
  timezone text not null default 'Asia/Jakarta',
  preferred_language text not null default 'id' check (preferred_language in ('id', 'en')),
  account_status text not null default 'active' check (account_status in ('active', 'deactivated', 'deleted')),
  role text not null default 'user' check (role in ('user', 'admin')),
  settings jsonb not null default '{
    "default_event_duration_minutes": 60,
    "default_reminder_minutes": 30,
    "confirmation_mode": "auto_high_confidence",
    "daily_agenda_enabled": false,
    "quiet_hours_start": null,
    "quiet_hours_end": null
  }'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create index if not exists idx_profiles_whatsapp_number on public.profiles(whatsapp_number) where whatsapp_number is not null;

-- 2. conversations & whatsapp_messages
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  channel text not null default 'whatsapp' check (channel in ('whatsapp')),
  conversation_status text not null default 'active' check (conversation_status in ('active', 'archived')),
  context_data jsonb not null default '{}'::jsonb,
  pending_action jsonb,
  last_message_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  whatsapp_message_id text not null unique,
  message_direction text not null check (message_direction in ('inbound', 'outbound')),
  message_type text not null check (message_type in ('text', 'audio', 'interactive')),
  message_content text,
  processing_status text not null default 'received' check (
    processing_status in ('received', 'queued', 'processing', 'completed', 'failed', 'ignored')
  ),
  provider_status text check (provider_status in ('sent', 'delivered', 'read', 'failed')),
  ai_result jsonb,
  received_at timestamptz not null default timezone('utc', now()),
  processed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_whatsapp_messages_user_created on public.whatsapp_messages(user_id, created_at desc);

-- 3. events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  timezone text not null default 'Asia/Jakarta',
  is_all_day boolean not null default false,
  location text,
  category text not null default 'other' check (
    category in ('work', 'education', 'personal', 'health', 'family', 'meeting', 'travel', 'finance', 'other')
  ),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'cancelled', 'postponed')),
  recurrence_rule text,
  recurrence_parent_id uuid references public.events(id) on delete set null,
  external_event_id text,
  sync_status text not null default 'not_synced' check (sync_status in ('not_synced', 'pending', 'synced', 'failed')),
  source text not null default 'dashboard' check (source in ('whatsapp', 'dashboard')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz,
  constraint chk_events_time_order check (is_all_day or end_at > start_at)
);

create index if not exists idx_events_user_start on public.events(user_id, start_at) where deleted_at is null;

-- 4. tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  description text,
  due_at timestamptz,
  timezone text not null default 'Asia/Jakarta',
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  category text not null default 'other' check (
    category in ('work', 'education', 'personal', 'health', 'family', 'meeting', 'travel', 'finance', 'other')
  ),
  related_event_id uuid references public.events(id) on delete set null,
  source text not null default 'dashboard' check (source in ('whatsapp', 'dashboard')),
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create index if not exists idx_tasks_user_due on public.tasks(user_id, due_at) where deleted_at is null;

-- 5. reminders (unified for event & task reminders)
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('event', 'task')),
  target_id uuid not null,
  channel text not null default 'whatsapp' check (channel in ('whatsapp', 'google_calendar')),
  minutes_before integer not null default 30 check (minutes_before >= 0),
  scheduled_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'sent', 'failed', 'cancelled')),
  last_triggered_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_reminders_status_scheduled on public.reminders(status, scheduled_at) where status = 'pending';

-- 6. calendar_connections
create table if not exists public.calendar_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null default 'google' check (provider in ('google')),
  provider_email text,
  calendar_id text not null default 'primary',
  access_token_encrypted text not null,
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  connection_status text not null default 'connected' check (connection_status in ('connected', 'needs_reauth', 'disconnected')),
  last_sync_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, provider)
);

-- 7. calendar_sync_logs & notifications
create table if not exists public.calendar_sync_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  calendar_connection_id uuid references public.calendar_connections(id) on delete set null,
  event_id uuid references public.events(id) on delete set null,
  external_event_id text,
  operation_type text not null check (operation_type in ('create', 'update', 'delete')),
  sync_direction text not null default 'outbound',
  sync_status text not null check (sync_status in ('pending', 'success', 'failed')),
  error_code text,
  error_message text,
  attempt_count integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reminder_id uuid references public.reminders(id) on delete set null,
  channel text not null check (channel in ('whatsapp', 'google_calendar')),
  notification_type text not null,
  provider_message_id text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'sent', 'delivered', 'read', 'failed', 'cancelled', 'retrying')),
  scheduled_at timestamptz not null,
  sent_at timestamptz,
  delivered_at timestamptz,
  read_at timestamptz,
  failure_reason text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_scheduled on public.notifications(user_id, scheduled_at desc);

-- 8. webhook_events (server-side idempotency)
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('whatsapp', 'google')),
  external_event_id text not null,
  event_type text not null,
  processing_status text not null default 'received' check (processing_status in ('received', 'queued', 'processing', 'completed', 'failed', 'ignored')),
  payload_reference jsonb,
  received_at timestamptz not null default timezone('utc', now()),
  processed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique (provider, external_event_id)
);

-- 9. audit_logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  actor_type text not null check (actor_type in ('user', 'ai', 'worker', 'admin')),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

-- Updated_at triggers
create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_conversations_updated_at before update on public.conversations for each row execute function public.set_updated_at();
create trigger trg_events_updated_at before update on public.events for each row execute function public.set_updated_at();
create trigger trg_tasks_updated_at before update on public.tasks for each row execute function public.set_updated_at();
create trigger trg_reminders_updated_at before update on public.reminders for each row execute function public.set_updated_at();
create trigger trg_calendar_connections_updated_at before update on public.calendar_connections for each row execute function public.set_updated_at();

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.events enable row level security;
alter table public.tasks enable row level security;
alter table public.reminders enable row level security;
alter table public.calendar_connections enable row level security;
alter table public.calendar_sync_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.webhook_events enable row level security;
alter table public.audit_logs enable row level security;

-- Helper: resolve current profile.id from auth.uid()
create or replace function public.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.profiles where auth_user_id = auth.uid() and deleted_at is null limit 1;
$$;

create policy "profiles_own_select" on public.profiles for select using (auth_user_id = auth.uid());
create policy "profiles_own_update" on public.profiles for update using (auth_user_id = auth.uid());

create policy "conversations_own_all" on public.conversations for all using (user_id = public.current_profile_id());
create policy "whatsapp_messages_own_select" on public.whatsapp_messages for select using (user_id = public.current_profile_id());
create policy "events_own_all" on public.events for all using (user_id = public.current_profile_id());
create policy "tasks_own_all" on public.tasks for all using (user_id = public.current_profile_id());
create policy "reminders_own_all" on public.reminders for all using (user_id = public.current_profile_id());
create policy "calendar_connections_own_select" on public.calendar_connections for select using (user_id = public.current_profile_id());
create policy "calendar_sync_logs_own_select" on public.calendar_sync_logs for select using (user_id = public.current_profile_id());
create policy "notifications_own_select" on public.notifications for select using (user_id = public.current_profile_id());
create policy "audit_logs_own_select" on public.audit_logs for select using (user_id = public.current_profile_id());
-- webhook_events has no user policies: only service_role may access it.
