create table public.games (
  id text primary key check (length(btrim(id)) > 0),
  title text not null check (length(btrim(title)) > 0),
  short_description text not null,
  description text not null,
  modalities text[] not null default '{}',
  goals text[] not null default '{}',
  age_groups text[] not null default '{}',
  duration_minutes integer not null check (duration_minutes > 0),
  formats text[] not null
    check (
      cardinality(formats) > 0
      and formats <@ array['Individual', 'Group']::text[]
      and array_position(formats, null) is null
    ),
  difficulty text not null
    check (difficulty in ('Gentle start', 'Growing challenge', 'Deep dive')),
  play_mode text not null
    check (play_mode in ('Therapist-guided', 'Independent play')),
  skills text[] not null default '{}'
    check (array_position(skills, null) is null),
  therapist_instructions text[] not null default '{}'
    check (array_position(therapist_instructions, null) is null),
  client_instructions text not null,
  thumbnail_label text not null,
  activity_content text not null,
  preview_type text not null
    check (
      preview_type in (
        'weather-check-in',
        'thought-path',
        'values-garden',
        'creative-drawing',
        'feelings-monster'
      )
    ),
  category text
    check (
      category is null
      or category in (
        'Therapeutic Activities',
        'Creative and Art-Based Games'
      )
    ),
  experience text
    check (experience is null or experience in ('drawing-studio', 'feelings-monster')),
  status text not null default 'draft'
    check (status in ('draft', 'pending-review', 'approved', 'archived')),
  created_at timestamptz not null default now(),
  last_updated timestamptz not null default now(),
  constraint games_modalities_allowed check (
    modalities <@ array[
      'CBT',
      'DBT',
      'ACT',
      'Play Therapy',
      'Mindfulness',
      'Motivational Interviewing',
      'Narrative Therapy',
      'Solution-Focused Therapy',
      'Social-Emotional Learning',
      'Psychoeducation',
      'Trauma-Informed Interventions',
      'Art-based intervention',
      'Play-based intervention'
    ]::text[]
    and array_position(modalities, null) is null
  ),
  constraint games_goals_allowed check (
    goals <@ array[
      'Emotional identification',
      'Emotional regulation',
      'Anxiety management',
      'Depression',
      'Self-esteem',
      'Coping skills',
      'Distress tolerance',
      'Impulse control',
      'Communication',
      'Social skills',
      'Problem-solving',
      'Boundaries',
      'Grief and loss',
      'Anger management',
      'Resilience',
      'Emotional expression',
      'Emotional awareness',
      'Self-expression',
      'Relaxation',
      'Creativity'
    ]::text[]
    and array_position(goals, null) is null
  ),
  constraint games_age_groups_allowed check (
    age_groups <@ array[
      'Early childhood (3–5)',
      'Children (6–8)',
      'Preteens (9–12)',
      'Adolescents (13–17)',
      'Young adults (18–24)',
      'Adults (25+)'
    ]::text[]
    and array_position(age_groups, null) is null
  )
);

create index games_status_idx on public.games (status);
create index games_title_idx on public.games (title);
create index games_modalities_idx on public.games using gin (modalities);
create index games_goals_idx on public.games using gin (goals);
create index games_age_groups_idx on public.games using gin (age_groups);

alter table public.games enable row level security;

revoke all on table public.games from public, anon, authenticated;
grant select on table public.games to anon, authenticated;
grant insert, update on table public.games to authenticated;

create policy "Anyone can read approved games"
  on public.games
  for select
  to anon, authenticated
  using (status = 'approved');

create policy "Platform admin can read all games"
  on public.games
  for select
  to authenticated
  using ((select public.is_platform_admin()));

create policy "Platform admin can create games"
  on public.games
  for insert
  to authenticated
  with check ((select public.is_platform_admin()));

create policy "Platform admin can update games"
  on public.games
  for update
  to authenticated
  using ((select public.is_platform_admin()))
  with check ((select public.is_platform_admin()));
