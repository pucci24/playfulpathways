create table public.shared_game_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  game_id text not null references public.games (id) on delete cascade,
  invitation_token_hash text not null unique
    check (invitation_token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  ended_at timestamptz,
  check (expires_at > created_at)
);

create index shared_game_sessions_owner_created_idx
  on public.shared_game_sessions (owner_id, created_at desc);
create index shared_game_sessions_expiry_idx
  on public.shared_game_sessions (expires_at);

alter table public.shared_game_sessions enable row level security;
revoke all on table public.shared_game_sessions from public, anon, authenticated;

do $$
begin
  create role shared_session_participant nologin;
exception
  when duplicate_object then null;
end;
$$;

grant shared_session_participant to authenticator;
grant usage on schema public, auth, realtime to shared_session_participant;
grant execute on function auth.jwt() to shared_session_participant;
grant execute on function realtime.topic() to shared_session_participant;

create table public.shared_game_session_states (
  session_id uuid primary key
    references public.shared_game_sessions (id) on delete cascade,
  state jsonb,
  updated_at timestamptz not null default now(),
  check (state is null or octet_length(state::text) <= 65536)
);

alter table public.shared_game_session_states enable row level security;
revoke all on table public.shared_game_session_states from public, anon, authenticated;
grant select on table public.shared_game_session_states to shared_session_participant;
grant update (state) on table public.shared_game_session_states to shared_session_participant;
grant select, insert on table realtime.messages to shared_session_participant;

create or replace function public.touch_shared_game_session_state()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = clock_timestamp();
  return new;
end;
$$;

revoke all on function public.touch_shared_game_session_state() from public, anon, authenticated;

create trigger touch_shared_game_session_state_updated_at
  before update on public.shared_game_session_states
  for each row execute procedure public.touch_shared_game_session_state();

create or replace function public.can_access_shared_game_session(
  requested_session_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.jwt() -> 'app_metadata' ->> 'shared_session_id')
      = requested_session_id::text
    and (select auth.jwt() -> 'app_metadata' ->> 'shared_session_role')
      in ('therapist', 'client')
    and exists (
      select 1
      from public.shared_game_sessions as session
      join public.profiles as owner_profile on owner_profile.id = session.owner_id
      join public.games as game on game.id = session.game_id
      where session.id = requested_session_id
        and session.ended_at is null
        and session.expires_at > now()
        and owner_profile.role in ('therapist', 'admin')
        and game.status = 'approved'
    );
$$;

revoke all on function public.can_access_shared_game_session(uuid) from public, anon;
grant execute on function public.can_access_shared_game_session(uuid) to shared_session_participant;

create policy "Session participants can read active game state"
  on public.shared_game_session_states
  for select
  to shared_session_participant
  using ((select public.can_access_shared_game_session(session_id)));

create policy "Session participants can update active game state"
  on public.shared_game_session_states
  for update
  to shared_session_participant
  using ((select public.can_access_shared_game_session(session_id)))
  with check ((select public.can_access_shared_game_session(session_id)));

create or replace function public.can_access_shared_game_realtime_topic()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.shared_game_sessions as session
    where realtime.topic() = 'shared-game:' || session.id::text
      and (select public.can_access_shared_game_session(session.id))
  );
$$;

revoke all on function public.can_access_shared_game_realtime_topic() from public, anon;
grant execute on function public.can_access_shared_game_realtime_topic() to shared_session_participant;

create policy "Active session participants can receive private realtime messages"
  on realtime.messages
  for select
  to shared_session_participant
  using ((select public.can_access_shared_game_realtime_topic()));

create policy "Active session participants can send private realtime messages"
  on realtime.messages
  for insert
  to shared_session_participant
  with check ((select public.can_access_shared_game_realtime_topic()));
