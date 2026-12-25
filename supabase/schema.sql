-- =============================================================================
-- Patch Club Serverless Database Schema (Supabase / PostgreSQL 17)
-- Auth Providers: GitHub, GitLab, Bitbucket (via Supabase Auth OAuth)
-- =============================================================================

-- 1. PROFILES (Synced from GitHub / GitLab / Bitbucket OAuth on first sign-in)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique,
  username_set boolean not null default false,
  name text not null default 'Builder',
  avatar_url text not null default '',
  bio text not null default '',
  institution text not null default 'Student Innovation Network',
  department text not null default 'Computer Science & Engineering',
  graduation_year text not null default '',
  location text not null default '',
  portfolio_url text not null default '',
  github_url text not null default '',
  provider text not null default 'github',
  github_username text not null default '',
  gitlab_username text not null default '',
  show_github_contributions boolean not null default true,
  show_gitlab_contributions boolean not null default true,
  availability text not null default 'Available for Hackathons & Projects',
  skills text[] not null default '{}',
  learning_interests text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists username_set boolean not null default false;
alter table public.profiles
  add column if not exists github_username text not null default '';
alter table public.profiles
  add column if not exists gitlab_username text not null default '';
alter table public.profiles
  add column if not exists show_github_contributions boolean not null default true;
alter table public.profiles
  add column if not exists show_gitlab_contributions boolean not null default true;

-- 2. PROJECTS
create table if not exists public.projects (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]*$' and char_length(id) >= 2),
  owner_id uuid references public.profiles(id) on delete set null,
  title text not null,
  pitch text not null,
  description text not null default '',
  creator_name text not null,
  creator_avatar text not null default '',
  creator_github text,
  banner_gradient text not null default 'from-black to-neutral-800',
  category text not null default 'Web Development',
  tech_stack text[] not null default '{}',
  github_url text not null default '',
  live_url text,
  funding_goal numeric(10, 2),
  funding_raised numeric(10, 2) not null default 0,
  help_needed jsonb not null default '{"sponsor":false,"collaborate":true,"guide":false,"contribute":true}'::jsonb,
  base_star_count integer not null default 38,
  created_at timestamptz not null default now()
);

create index if not exists projects_owner_id_idx on public.projects (owner_id);
create index if not exists projects_created_at_idx on public.projects (created_at desc);

-- 3. PROJECT STARS
create table if not exists public.project_stars (
  project_id text not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create index if not exists project_stars_user_id_idx on public.project_stars (user_id);

-- 4. OPEN ROLES (Skill Gaps)
create table if not exists public.open_roles (
  id text primary key default gen_random_uuid()::text,
  project_id text not null references public.projects(id) on delete cascade,
  role_name text not null,
  description text not null default '',
  skills_needed text[] not null default '{}',
  status text not null default 'open' check (status in ('open', 'filled')),
  created_at timestamptz not null default now()
);

create index if not exists open_roles_project_id_idx on public.open_roles (project_id);

-- 5. COLLABORATOR APPLICATIONS
create table if not exists public.collaborator_applications (
  id text primary key default gen_random_uuid()::text,
  project_id text not null references public.projects(id) on delete cascade,
  project_title text not null,
  role_name text not null,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  applicant_name text not null,
  applicant_contact text not null,
  skills text not null default '',
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  applied_at timestamptz not null default now()
);

create index if not exists collaborator_apps_project_id_idx on public.collaborator_applications (project_id);
create index if not exists collaborator_apps_applicant_id_idx on public.collaborator_applications (applicant_id);

-- 6. STARTER TASKS / ISSUES
create table if not exists public.contribute_issues (
  id text primary key default gen_random_uuid()::text,
  project_id text not null references public.projects(id) on delete cascade,
  title text not null,
  difficulty text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  link text not null default '#',
  status text not null default 'open' check (status in ('open', 'claimed', 'merged')),
  claimed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists contribute_issues_project_id_idx on public.contribute_issues (project_id);
create index if not exists contribute_issues_claimed_by_idx on public.contribute_issues (claimed_by);

-- 7. GUIDANCE Q&A THREADS & REPLIES
create table if not exists public.guidance_topics (
  id text primary key default gen_random_uuid()::text,
  project_id text not null references public.projects(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  question text not null,
  asked_by text not null,
  asked_at timestamptz not null default now()
);

create index if not exists guidance_topics_project_id_idx on public.guidance_topics (project_id);
create index if not exists guidance_topics_author_id_idx on public.guidance_topics (author_id);

create table if not exists public.guidance_replies (
  id text primary key default gen_random_uuid()::text,
  topic_id text not null references public.guidance_topics(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  replied_by text not null,
  reply_text text not null,
  is_creator boolean not null default false,
  replied_at timestamptz not null default now()
);

create index if not exists guidance_replies_topic_id_idx on public.guidance_replies (topic_id);
create index if not exists guidance_replies_author_id_idx on public.guidance_replies (author_id);

-- 8. SPONSORSHIP TIERS & SPONSORS
create table if not exists public.sponsorship_tiers (
  id text primary key default gen_random_uuid()::text,
  project_id text not null references public.projects(id) on delete cascade,
  name text not null,
  amount numeric(10, 2) not null check (amount > 0),
  benefits text not null default ''
);

create index if not exists sponsorship_tiers_project_id_idx on public.sponsorship_tiers (project_id);

create table if not exists public.sponsors (
  id text primary key default gen_random_uuid()::text,
  project_id text not null references public.projects(id) on delete cascade,
  sponsor_id uuid references public.profiles(id) on delete set null,
  name text not null,
  avatar text not null default '',
  amount numeric(10, 2) not null check (amount > 0),
  message text,
  sponsored_at timestamptz not null default now()
);

create index if not exists sponsors_project_id_idx on public.sponsors (project_id);
create index if not exists sponsors_sponsor_id_idx on public.sponsors (sponsor_id);

-- =============================================================================
-- ROW LEVEL SECURITY & LEAST-PRIVILEGE GRANTS
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_stars enable row level security;
alter table public.open_roles enable row level security;
alter table public.collaborator_applications enable row level security;
alter table public.contribute_issues enable row level security;
alter table public.guidance_topics enable row level security;
alter table public.guidance_replies enable row level security;
alter table public.sponsorship_tiers enable row level security;
alter table public.sponsors enable row level security;

grant usage on schema public to anon, authenticated;

grant select on
  public.profiles,
  public.projects,
  public.project_stars,
  public.open_roles,
  public.contribute_issues,
  public.guidance_topics,
  public.guidance_replies,
  public.sponsorship_tiers,
  public.sponsors
to anon;

grant select, insert, update, delete on
  public.profiles,
  public.projects,
  public.project_stars,
  public.open_roles,
  public.collaborator_applications,
  public.contribute_issues,
  public.guidance_topics,
  public.guidance_replies,
  public.sponsorship_tiers,
  public.sponsors
to authenticated;

-- Profiles policies
drop policy if exists "profiles_select_public" on public.profiles;
create policy "profiles_select_public" on public.profiles
  for select to anon, authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Projects policies
drop policy if exists "projects_select_public" on public.projects;
create policy "projects_select_public" on public.projects
  for select to anon, authenticated
  using (true);

drop policy if exists "projects_insert_owner" on public.projects;
create policy "projects_insert_owner" on public.projects
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "projects_update_owner" on public.projects;
create policy "projects_update_owner" on public.projects
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "projects_delete_owner" on public.projects;
create policy "projects_delete_owner" on public.projects
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Project stars policies
drop policy if exists "project_stars_select_public" on public.project_stars;
create policy "project_stars_select_public" on public.project_stars
  for select to anon, authenticated
  using (true);

drop policy if exists "project_stars_insert_own" on public.project_stars;
create policy "project_stars_insert_own" on public.project_stars
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "project_stars_delete_own" on public.project_stars;
create policy "project_stars_delete_own" on public.project_stars
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Open roles policies
drop policy if exists "open_roles_select_public" on public.open_roles;
create policy "open_roles_select_public" on public.open_roles
  for select to anon, authenticated
  using (true);

drop policy if exists "open_roles_insert_owner" on public.open_roles;
create policy "open_roles_insert_owner" on public.open_roles
  for insert to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

drop policy if exists "open_roles_update_owner" on public.open_roles;
create policy "open_roles_update_owner" on public.open_roles
  for update to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

drop policy if exists "open_roles_delete_owner" on public.open_roles;
create policy "open_roles_delete_owner" on public.open_roles
  for delete to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

-- Collaborator applications policies (private to applicant + project owner)
drop policy if exists "applications_select_participants" on public.collaborator_applications;
create policy "applications_select_participants" on public.collaborator_applications
  for select to authenticated
  using (
    (select auth.uid()) = applicant_id
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

drop policy if exists "applications_insert_applicant" on public.collaborator_applications;
create policy "applications_insert_applicant" on public.collaborator_applications
  for insert to authenticated
  with check ((select auth.uid()) = applicant_id);

drop policy if exists "applications_update_owner" on public.collaborator_applications;
create policy "applications_update_owner" on public.collaborator_applications
  for update to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

-- Starter tasks / issues policies
drop policy if exists "issues_select_public" on public.contribute_issues;
create policy "issues_select_public" on public.contribute_issues
  for select to anon, authenticated
  using (true);

drop policy if exists "issues_insert_owner" on public.contribute_issues;
create policy "issues_insert_owner" on public.contribute_issues
  for insert to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

drop policy if exists "issues_update_owner" on public.contribute_issues;
create policy "issues_update_owner" on public.contribute_issues
  for update to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

drop policy if exists "issues_claim_contributor" on public.contribute_issues;
create policy "issues_claim_contributor" on public.contribute_issues
  for update to authenticated
  using (status = 'open')
  with check (status = 'claimed' and claimed_by = (select auth.uid()));

drop policy if exists "issues_delete_owner" on public.contribute_issues;
create policy "issues_delete_owner" on public.contribute_issues
  for delete to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

-- Guidance topics & replies policies
drop policy if exists "guidance_topics_select_public" on public.guidance_topics;
create policy "guidance_topics_select_public" on public.guidance_topics
  for select to anon, authenticated
  using (true);

drop policy if exists "guidance_topics_insert_auth" on public.guidance_topics;
create policy "guidance_topics_insert_auth" on public.guidance_topics
  for insert to authenticated
  with check ((select auth.uid()) = author_id);

drop policy if exists "guidance_replies_select_public" on public.guidance_replies;
create policy "guidance_replies_select_public" on public.guidance_replies
  for select to anon, authenticated
  using (true);

drop policy if exists "guidance_replies_insert_auth" on public.guidance_replies;
create policy "guidance_replies_insert_auth" on public.guidance_replies
  for insert to authenticated
  with check ((select auth.uid()) = author_id);

-- Sponsorship tiers & sponsors policies
drop policy if exists "sponsorship_tiers_select_public" on public.sponsorship_tiers;
create policy "sponsorship_tiers_select_public" on public.sponsorship_tiers
  for select to anon, authenticated
  using (true);

drop policy if exists "sponsorship_tiers_insert_owner" on public.sponsorship_tiers;
create policy "sponsorship_tiers_insert_owner" on public.sponsorship_tiers
  for insert to authenticated
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

drop policy if exists "sponsors_select_public" on public.sponsors;
create policy "sponsors_select_public" on public.sponsors
  for select to anon, authenticated
  using (true);

drop policy if exists "sponsors_insert_auth" on public.sponsors;
create policy "sponsors_insert_auth" on public.sponsors
  for insert to authenticated
  with check ((select auth.uid()) = sponsor_id);

-- =============================================================================
-- OAUTH PROFILE SYNC TRIGGER (GitHub, GitLab, Bitbucket)
-- =============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_handle text;
  display_name text;
  avatar text;
  oauth_provider text;
begin
  base_handle := coalesce(
    nullif(new.raw_user_meta_data->>'user_name', ''),
    nullif(new.raw_user_meta_data->>'preferred_username', ''),
    nullif(new.raw_user_meta_data->>'nickname', ''),
    'builder-' || left(new.id::text, 8)
  );
  display_name := coalesce(
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'name', ''),
    base_handle
  );
  avatar := coalesce(
    nullif(new.raw_user_meta_data->>'avatar_url', ''),
    ''
  );
  oauth_provider := coalesce(
    nullif(new.raw_app_meta_data->>'provider', ''),
    'github'
  );

  insert into public.profiles (
    id,
    handle,
    username_set,
    name,
    avatar_url,
    provider,
    github_username,
    gitlab_username,
    github_url
  )
  values (
    new.id,
    null,
    false,
    display_name,
    avatar,
    oauth_provider,
    case when oauth_provider = 'github' then base_handle else '' end,
    case when oauth_provider = 'gitlab' then base_handle else '' end,
    case
      when oauth_provider = 'github' then 'https://github.com/' || base_handle
      when oauth_provider = 'gitlab' then 'https://gitlab.com/' || base_handle
      when oauth_provider = 'bitbucket' then 'https://bitbucket.org/' || base_handle
      else ''
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

update public.profiles set handle = null where not username_set;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================================================
-- SEED DATA (Initial Showcases, Roles, Tasks, Guidance)
-- =============================================================================

insert into public.projects (
  id, title, pitch, description, creator_name, creator_avatar, creator_github,
  category, tech_stack, github_url, live_url, funding_goal, funding_raised, help_needed
) values
  (
    'campus-recycling',
    'Campus Recycling App',
    'Build a smarter recycling experience for college campuses.',
    'A student project looking for the right people to make an environmental impact by streamlining campus recycling, waste audit telemetry, and student eco-rewards.',
    'Maya Patel',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'mayapatel',
    'Web Development',
    array['React', 'PostgreSQL'],
    'https://github.com/PatchClubdot/campus-recycling',
    'https://recycling.campus.devsnapz.org',
    1000,
    300,
    '{"sponsor":false,"collaborate":true,"guide":true,"contribute":true}'::jsonb
  ),
  (
    'studymate-ai',
    'StudyMate AI',
    'Personalized study planning for students.',
    'An intelligent study scheduling and spaced repetition assistant that adapts study sessions according to upcoming exam dates, course syllabi, and student cognitive performance.',
    'David Miller',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'davidmiller-dev',
    'AI / ML',
    array['Python', 'Machine Learning', 'FastAPI', 'React'],
    'https://github.com/PatchClubdot/studymate-ai',
    'https://studymate.devsnapz.org',
    2500,
    750,
    '{"sponsor":false,"collaborate":true,"guide":true,"contribute":true}'::jsonb
  ),
  (
    'openfarm',
    'OpenFarm',
    'An open platform for smarter agricultural insights.',
    'An open platform connecting small-scale agricultural cooperatives with micro-climate models, soil telemetry, and predictive harvest analytics.',
    'Sana Patel',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'sanapatel-agri',
    'Web Development',
    array['JavaScript', 'Data', 'Node.js', 'PostgreSQL'],
    'https://github.com/PatchClubdot/openfarm',
    'https://openfarm.devsnapz.org',
    1500,
    420,
    '{"sponsor":true,"collaborate":true,"guide":false,"contribute":true}'::jsonb
  ),
  (
    'ai-verse',
    'AiVerse',
    'A generative sandbox for running multi-agent simulations in the browser.',
    'AiVerse is an open-source playground where developers can spin up autonomous LLM-powered agents that interact with each other in a virtual canvas.',
    'Frozen',
    'https://avatars.githubusercontent.com/u/174297688?s=96&v=4',
    'frozenofcl',
    'AI / ML',
    array['React', 'TypeScript', 'Node.js', 'Vector DB', 'OpenAI API'],
    'https://github.com/frozenofcl/AiVerse',
    'https://aiverse.frozenn.in',
    2000,
    450,
    '{"sponsor":true,"collaborate":true,"guide":true,"contribute":true}'::jsonb
  ),
  (
    'campus-ecosync',
    'Campus EcoSync',
    'Smart IoT and Edge telemetry system monitoring dormitory energy waste and recycling loads.',
    'EcoSync pairs low-cost ESP32 microcontrollers with ultrasonic sensors and power-metering clamps across campus buildings.',
    'Ananya Sharma',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'ananya-sharma',
    'Web Development',
    array['C++', 'ESP32', 'Python', 'MQTT', 'TimescaleDB'],
    'https://github.com/PatchClubdot/campus-ecosync',
    'https://ecosync.campus.devsnapz.org',
    1500,
    620,
    '{"sponsor":false,"collaborate":true,"guide":true,"contribute":true}'::jsonb
  ),
  (
    'medvision-ai',
    'MedVision-AI',
    'Open-access federated computer vision tool for student pulmonary X-ray analysis.',
    'MedVision-AI allows bio-engineering and computer science students to train chest X-ray segmentation models without centralizing patient scans.',
    'Rohan Verma',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'rohan-verma-ml',
    'AI / ML',
    array['Python', 'PyTorch', 'ONNX', 'FastAPI', 'React'],
    'https://github.com/PatchClubdot/medvision-ai',
    'https://medvision.devsnapz.org',
    3000,
    1100,
    '{"sponsor":true,"collaborate":true,"guide":true,"contribute":false}'::jsonb
  )
on conflict (id) do nothing;

insert into public.open_roles (id, project_id, role_name, description, skills_needed, status) values
  ('role-rec-1', 'campus-recycling', 'UI/UX Designer', 'Design intuitive recycling bin locator maps, progress stats, and gamified student sorting dashboards.', array['UI/UX', 'Figma', 'React'], 'open'),
  ('role-sm-1', 'studymate-ai', 'Frontend Developer', 'Implement reactive schedule calendars, drag-and-drop revision blocks, and progress analytics.', array['React', 'TypeScript', 'TailwindCSS'], 'open'),
  ('role-of-1', 'openfarm', 'Backend Developer', 'Design high-throughput ingestion pipelines for sensor data and spatial telemetry queries.', array['JavaScript', 'Data', 'Node.js', 'PostgreSQL'], 'open'),
  ('role-1', 'ai-verse', 'Frontend Engineer (Canvas/Motion)', 'Need help building the interactive agent grid visualizer and custom canvas dragging controls.', array['React', 'Framer Motion', 'Canvas API'], 'open'),
  ('role-eco-1', 'campus-ecosync', 'Embedded Firmware Developer', 'Need expertise in FreeRTOS and low-power deep sleep cycles on ESP32 boards.', array['C++', 'ESP32', 'FreeRTOS'], 'open'),
  ('role-med-1', 'medvision-ai', 'Deep Learning / Vision Researcher', 'Optimize U-Net backbone for real-time mobile segmentation and reduce inference latency.', array['PyTorch', 'Computer Vision', 'ONNX Runtime'], 'open')
on conflict (id) do nothing;

insert into public.contribute_issues (id, project_id, title, difficulty, link, status) values
  ('issue-rec-1', 'campus-recycling', 'Add campus dorm building dropdown filter', 'easy', 'https://github.com/PatchClubdot/campus-recycling/issues/1', 'open'),
  ('issue-sm-1', 'studymate-ai', 'Add daily focus streak counter widget', 'easy', 'https://github.com/PatchClubdot/studymate-ai/issues/3', 'open'),
  ('issue-of-1', 'openfarm', 'Add CSV telemetry exporter for researchers', 'medium', 'https://github.com/PatchClubdot/openfarm/issues/8', 'open')
on conflict (id) do nothing;

insert into public.guidance_topics (id, project_id, question, asked_by, asked_at) values
  ('guide-rec-1', 'campus-recycling', 'What is the most accessible color scheme for bin fill-level status indicators?', 'Maya Patel', '2026-09-10T11:00:00Z'),
  ('guide-sm-1', 'studymate-ai', 'How to handle timezone conversions accurately when sharing study calendars across student cohorts?', 'David Miller', '2026-09-12T14:30:00Z')
on conflict (id) do nothing;

insert into public.sponsorship_tiers (id, project_id, name, amount, benefits) values
  ('tier-rec-1', 'campus-recycling', 'Campus Supporter', 10, 'Listed in project README and campus showcase'),
  ('tier-rec-2', 'campus-recycling', 'Sensor Kit Sponsor', 50, 'Sponsor one campus smart bin node'),
  ('tier-of-1', 'openfarm', 'Data Seed Backer', 15, 'Early access to open soil datasets'),
  ('tier-of-2', 'openfarm', 'Co-op Compute Sponsor', 50, 'Supports seasonal climate model training')
on conflict (id) do nothing;

-- =============================================================================
-- Transactional collaboration workflows
-- =============================================================================

-- Existing application clients use these RPCs so a failed child insert rolls
-- back the entire project and an approved role cannot be assigned twice.
create or replace function public.publish_project(
  project_data jsonb, roles_data jsonb, issues_data jsonb, tiers_data jsonb
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  project_key text := project_data->>'id';
begin
  if auth.uid() is null then raise exception 'Sign in to publish a project'; end if;
  insert into public.projects (
    id, owner_id, title, pitch, description, creator_name, creator_avatar,
    creator_github, banner_gradient, category, tech_stack, github_url, live_url,
    funding_goal, help_needed, base_star_count
  ) values (
    project_key, auth.uid(), project_data->>'title', project_data->>'pitch',
    project_data->>'description', project_data->>'creator_name',
    project_data->>'creator_avatar', project_data->>'creator_github',
    project_data->>'banner_gradient', project_data->>'category',
    array(select jsonb_array_elements_text(project_data->'tech_stack')),
    project_data->>'github_url', project_data->>'live_url',
    (project_data->>'funding_goal')::numeric, project_data->'help_needed', 0
  );
  insert into public.open_roles (id, project_id, role_name, description, skills_needed)
    select r.id, project_key, r.role_name, r.description, r.skills_needed
    from jsonb_to_recordset(roles_data) as r(id text, role_name text, description text, skills_needed text[]);
  insert into public.contribute_issues (id, project_id, title, difficulty, link)
    select i.id, project_key, i.title, i.difficulty, i.link
    from jsonb_to_recordset(issues_data) as i(id text, title text, difficulty text, link text);
  insert into public.sponsorship_tiers (id, project_id, name, amount, benefits)
    select t.id, project_key, t.name, t.amount, t.benefits
    from jsonb_to_recordset(tiers_data) as t(id text, name text, amount numeric, benefits text);
end;
$$;
revoke execute on function public.publish_project(jsonb, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.publish_project(jsonb, jsonb, jsonb, jsonb) to authenticated;

create or replace function public.review_application(application_id text, decision text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  application public.collaborator_applications%rowtype;
  affected integer;
begin
  if auth.uid() is null or decision not in ('approved', 'declined') then
    raise exception 'Invalid application decision';
  end if;
  select a.* into application from public.collaborator_applications a
  join public.projects p on p.id = a.project_id
  where a.id = application_id and p.owner_id = auth.uid();
  if not found then raise exception 'Application not found in your workspace'; end if;
  -- Serialize decisions for the same project before taking application locks.
  perform 1 from public.projects where id = application.project_id for update;
  select * into application from public.collaborator_applications where id = application_id for update;
  if application.status <> 'pending' then raise exception 'This request has already been reviewed'; end if;
  if decision = 'approved' then
    update public.open_roles set status = 'filled'
    where project_id = application.project_id and role_name = application.role_name and status = 'open';
    get diagnostics affected = row_count;
    if affected <> 1 then raise exception 'This role is no longer available'; end if;
    update public.collaborator_applications set status = 'declined'
    where project_id = application.project_id and role_name = application.role_name
      and status = 'pending' and id <> application_id;
  end if;
  update public.collaborator_applications set status = decision where id = application_id;
end;
$$;
revoke execute on function public.review_application(text, text) from public, anon;
grant execute on function public.review_application(text, text) to authenticated;
revoke update on public.collaborator_applications from authenticated;

-- Validate applications and serialize their creation against role decisions.
create or replace function public.validate_application() returns trigger
language plpgsql security definer set search_path = '' as $$
declare project_owner uuid;
begin
  select owner_id into project_owner from public.projects where id = new.project_id for update;
  if project_owner is null or project_owner = new.applicant_id then
    raise exception 'Applications require another builder’s published project';
  end if;
  if new.status <> 'pending' or not exists (
    select 1 from public.open_roles where project_id = new.project_id
      and role_name = new.role_name and status = 'open'
  ) then raise exception 'This role is no longer available'; end if;
  if exists (
    select 1 from public.collaborator_applications where project_id = new.project_id
      and role_name = new.role_name and applicant_id = new.applicant_id and status = 'pending'
  ) then raise exception 'You already applied for this role'; end if;
  return new;
end;
$$;
drop trigger if exists validate_application on public.collaborator_applications;
create trigger validate_application before insert on public.collaborator_applications
for each row execute function public.validate_application();

-- Public demo projects have no maintainer account. Keep their role listings
-- visible, and allow real collaboration requests on builder-owned projects.
drop policy if exists "guidance_replies_insert_auth" on public.guidance_replies;
create policy "guidance_replies_insert_auth" on public.guidance_replies for insert to authenticated
with check ((select auth.uid()) = author_id and (
  is_creator = exists (
    select 1 from public.guidance_topics t join public.projects p on p.id = t.project_id
    where t.id = topic_id and p.owner_id = (select auth.uid())
  )
));

drop policy if exists "issues_claim_contributor" on public.contribute_issues;
create or replace function public.claim_starter_task(issue_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to claim a task'; end if;
  update public.contribute_issues set status = 'claimed', claimed_by = auth.uid()
  where id = issue_id and status = 'open';
  if not found then raise exception 'This task is no longer available'; end if;
end;
$$;
revoke execute on function public.claim_starter_task(text) from public, anon;
grant execute on function public.claim_starter_task(text) to authenticated;
