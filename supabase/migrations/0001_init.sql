-- ============================================================
-- commint — auth, roles, moderation schema
-- Run once in the Supabase SQL editor (or `supabase db push`).
--
-- Roles: user < moderator < admin, stored on profiles.role.
-- Every ability is enforced by RLS — the browser only ever
-- holds the publishable key, never the service role key.
-- ============================================================

-- ------------------------------------------------------------
-- roles + profiles
-- ------------------------------------------------------------

create type public.user_role as enum ('user', 'moderator', 'admin');

-- Email lives only in auth.users. Nobody can select it through the data API;
-- staff read it through public.list_members() below.
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Member',
  avatar_url   text,
  role         public.user_role not null default 'user',
  banned       boolean not null default false,
  created_at   timestamptz not null default now()
);

create index profiles_role_idx on public.profiles (role);

-- Role checks used inside policies. security definer so policies on
-- profiles can call them without tripping profiles' own RLS recursion.
create or replace function public.is_moderator()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('moderator', 'admin')
      and not banned
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and not banned
  );
$$;

create or replace function public.is_banned()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and banned
  );
$$;

-- One profile per auth user, created on signup from Google metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(coalesce(new.email, ''), '@', 1),
      'Member'
    ),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
      nullif(new.raw_user_meta_data ->> 'picture', '')
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Column guard: identity fields are immutable, and role / ban status
-- may only change through an admin's own session.
create or replace function public.profiles_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'profile id is immutable';
  end if;
  if new.role is distinct from old.role
     or new.banned is distinct from old.banned then
    -- auth.uid() is null only for the service role / SQL editor; a signed-in
    -- client without admin rights never reaches here (RLS blocks the row).
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'only an admin can change role or ban status';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();

alter table public.profiles enable row level security;

-- Members need the full row (the admin panel lists staff and suspensions); the
-- anon role only ever receives the columns used to render public author chips.
revoke select on table public.profiles from anon;
grant select (id, display_name, avatar_url, role, created_at) on public.profiles to anon;

create policy "profiles are readable"
  on public.profiles for select
  to public
  using (true);

create policy "insert own profile"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

create policy "update own profile or any as admin"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "admins may delete profiles"
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- Staff directory. Emails stay in auth.users and are only joined here for
-- moderators/admins (members can still fetch their own row).
create or replace function public.list_members()
returns table (
  id           uuid,
  email        text,
  display_name text,
  avatar_url   text,
  role         public.user_role,
  banned       boolean,
  created_at   timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select p.id, u.email::text, p.display_name, p.avatar_url, p.role,
         p.banned, p.created_at
  from public.profiles p
  join auth.users u on u.id = p.id
  where public.is_moderator() or p.id = auth.uid()
  order by p.created_at desc;
$$;

revoke all on function public.list_members() from public, anon;
grant execute on function public.list_members() to authenticated;

-- ------------------------------------------------------------
-- community replies — live layer over the seeded topics
-- ------------------------------------------------------------

create table public.replies (
  id         uuid primary key default gen_random_uuid(),
  topic_id   text not null,
  author_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 20000),
  hidden     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index replies_topic_idx on public.replies (topic_id, created_at);
create index replies_author_idx on public.replies (author_id);

create or replace function public.replies_touch()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- hidden is a moderator lever; only mods may flip it.
  if new.hidden is distinct from old.hidden and not public.is_moderator() then
    raise exception 'only a moderator can hide or unhide a reply';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger replies_touch
  before update on public.replies
  for each row execute function public.replies_touch();

alter table public.replies enable row level security;

create policy "read visible replies"
  on public.replies for select
  to public
  using (
    not hidden
    or author_id = auth.uid()
    or public.is_moderator()
  );

create policy "members post replies"
  on public.replies for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and not public.is_banned()
    and not exists (
      select 1 from public.topic_flags f
      where f.topic_id = replies.topic_id and f.locked
    )
  );

create policy "author or moderator updates"
  on public.replies for update
  to authenticated
  using ((author_id = auth.uid() and not public.is_banned()) or public.is_moderator())
  with check ((author_id = auth.uid() and not public.is_banned()) or public.is_moderator());

create policy "author or moderator deletes"
  on public.replies for delete
  to authenticated
  using ((author_id = auth.uid() and not public.is_banned()) or public.is_moderator());

-- ------------------------------------------------------------
-- reports — members flag content, moderators clear the queue
-- ------------------------------------------------------------

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('topic', 'reply')),
  target_id   text not null,
  reason      text not null check (char_length(reason) between 3 and 1000),
  status      text not null default 'open'
              check (status in ('open', 'resolved', 'dismissed')),
  created_at  timestamptz not null default now(),
  resolved_by uuid references public.profiles (id),
  resolved_at timestamptz
);

create index reports_status_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;

create policy "mods read reports, reporters read their own"
  on public.reports for select
  to authenticated
  using (public.is_moderator() or reporter_id = auth.uid());

create policy "members file reports"
  on public.reports for insert
  to authenticated
  with check (reporter_id = auth.uid() and not public.is_banned());

create policy "mods resolve reports"
  on public.reports for update
  to authenticated
  using (public.is_moderator())
  with check (public.is_moderator());

-- ------------------------------------------------------------
-- topic flags — pin / lock the seeded topics
-- ------------------------------------------------------------

create table public.topic_flags (
  topic_id   text primary key,
  pinned     boolean not null default false,
  locked     boolean not null default false,
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now()
);

alter table public.topic_flags enable row level security;

create policy "flags are readable"
  on public.topic_flags for select
  to public
  using (true);

create policy "mods set flags"
  on public.topic_flags for all
  to authenticated
  using (public.is_moderator())
  with check (public.is_moderator());

-- ------------------------------------------------------------
-- moderation log — audit trail for the admin panel
-- ------------------------------------------------------------

create table public.mod_log (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid not null references public.profiles (id),
  action      text not null,
  target_type text not null,
  target_id   text not null,
  detail      text,
  created_at  timestamptz not null default now()
);

create index mod_log_recent_idx on public.mod_log (created_at desc);

alter table public.mod_log enable row level security;

create policy "mods read the log"
  on public.mod_log for select
  to authenticated
  using (public.is_moderator());

create policy "mods append the log"
  on public.mod_log for insert
  to authenticated
  with check (actor_id = auth.uid() and public.is_moderator());

-- ------------------------------------------------------------
-- site settings — admin-editable chrome copy
-- ------------------------------------------------------------

create table public.site_settings (
  key        text primary key,
  value      text not null,
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value)
values ('announcement', '📌 Bookmark now: commint.net 🌟')
on conflict (key) do nothing;

alter table public.site_settings enable row level security;

create policy "settings are readable"
  on public.site_settings for select
  to public
  using (true);

create policy "admins write settings"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ------------------------------------------------------------
-- table grants
-- ------------------------------------------------------------
-- Supabase projects normally get these through default privileges; this
-- project was created without them, so state them explicitly. RLS still
-- decides which rows every role can reach.

grant usage on schema public to anon, authenticated, service_role;

-- Guests read the public forum surface.
grant select on public.replies, public.topic_flags, public.site_settings
  to anon;

-- Signed-in members need the ordinary CRUD verbs; policies narrow them.
grant select, insert, update, delete
  on public.profiles, public.replies, public.reports,
     public.topic_flags, public.mod_log, public.site_settings
  to authenticated;

grant all on all tables in schema public to service_role;

-- ------------------------------------------------------------
-- first admin
-- ------------------------------------------------------------
-- Every Google sign-in creates a normal "user" profile. After you sign in
-- once, promote your own account from the Supabase SQL editor:
--
--   update public.profiles p
--      set role = 'admin'
--    from auth.users u
--   where u.id = p.id and u.email = 'you@example.com';
--
-- Then reload the site: Admin Panel appears in your account menu. Moderators
-- can be promoted the same way with role = 'moderator'.
