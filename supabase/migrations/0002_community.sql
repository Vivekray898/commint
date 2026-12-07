-- ============================================================
-- PYQwala — community discussions, saves, and member bios
-- Run after 0001_init.sql.
-- ============================================================

-- ------------------------------------------------------------
-- member profile extras
-- ------------------------------------------------------------

alter table public.profiles
  add column if not exists bio text not null default '';

alter table public.profiles
  drop constraint if exists profiles_bio_length;
alter table public.profiles
  add constraint profiles_bio_length check (char_length(bio) <= 240);

-- ------------------------------------------------------------
-- member-started discussions
-- ------------------------------------------------------------
-- Seeded topics stay in the content bundle; new discussions live here.
-- replies.topic_id is text, so it accepts both seeded ids and these uuids.

create table if not exists public.topics (
  id            uuid primary key default gen_random_uuid(),
  category_slug text not null check (char_length(category_slug) between 1 and 80),
  forum_slug    text not null check (char_length(forum_slug) between 1 and 80),
  author_id     uuid not null references public.profiles (id) on delete cascade,
  title         text not null check (char_length(title) between 8 and 160),
  body          text not null check (char_length(body) between 10 and 20000),
  views         integer not null default 0 check (views >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists topics_forum_recent_idx
  on public.topics (forum_slug, created_at desc);
create index if not exists topics_recent_idx
  on public.topics (created_at desc);
create index if not exists topics_author_idx
  on public.topics (author_id, created_at desc);

create or replace function public.topics_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists topics_touch on public.topics;
create trigger topics_touch
  before update on public.topics
  for each row execute function public.topics_touch();

alter table public.topics enable row level security;

drop policy if exists "topics are readable" on public.topics;
create policy "topics are readable"
  on public.topics for select
  to anon, authenticated
  using (true);

drop policy if exists "members start discussions" on public.topics;
create policy "members start discussions"
  on public.topics for insert
  to authenticated
  with check (author_id = auth.uid() and not public.is_banned());

drop policy if exists "authors and staff edit discussions" on public.topics;
create policy "authors and staff edit discussions"
  on public.topics for update
  to authenticated
  using (
    (author_id = auth.uid() and not public.is_banned())
    or public.is_moderator()
  )
  with check (
    (author_id = auth.uid() and not public.is_banned())
    or public.is_moderator()
  );

drop policy if exists "authors and staff delete discussions" on public.topics;
create policy "authors and staff delete discussions"
  on public.topics for delete
  to authenticated
  using (
    (author_id = auth.uid() and not public.is_banned())
    or public.is_moderator()
  );

-- Views are bumped through a definer function so guests can contribute
-- without being able to update rows directly.
create or replace function public.increment_topic_view(p_topic uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.topics
     set views = views + 1
   where id = p_topic;
$$;

revoke all on function public.increment_topic_view(uuid) from public;
grant execute on function public.increment_topic_view(uuid) to anon, authenticated;

-- ------------------------------------------------------------
-- saved discussions
-- ------------------------------------------------------------

create table if not exists public.bookmarks (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  topic_id   text not null check (char_length(topic_id) between 1 and 80),
  created_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create index if not exists bookmarks_topic_idx on public.bookmarks (topic_id);

alter table public.bookmarks enable row level security;

drop policy if exists "members read their saves" on public.bookmarks;
create policy "members read their saves"
  on public.bookmarks for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "members add their saves" on public.bookmarks;
create policy "members add their saves"
  on public.bookmarks for insert
  to authenticated
  with check (user_id = auth.uid() and not public.is_banned());

drop policy if exists "members remove their saves" on public.bookmarks;
create policy "members remove their saves"
  on public.bookmarks for delete
  to authenticated
  using (user_id = auth.uid());

-- ------------------------------------------------------------
-- grants
-- ------------------------------------------------------------

grant usage on schema public to anon, authenticated, service_role;

grant select on public.topics to anon;
grant select, insert, update, delete on public.topics to authenticated;
grant select, insert, delete on public.bookmarks to authenticated;

grant all on all tables in schema public to service_role;
