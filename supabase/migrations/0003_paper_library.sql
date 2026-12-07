-- ============================================================
-- commint — paper library backend
--
-- ONE papers table is the source of truth for PYQs + syllabus.
-- Public taxonomy is stored separately so empty courses, years,
-- semesters and subjects can still be browsed.
-- ============================================================

-- ------------------------------------------------------------
-- public taxonomy
-- ------------------------------------------------------------

create table if not exists public.paper_courses (
  code       text primary key check (char_length(code) between 1 and 20),
  name       text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

create table if not exists public.paper_years (
  year       integer primary key check (year between 2000 and 2100),
  created_at timestamptz not null default now()
);

create table if not exists public.paper_semesters (
  number     integer primary key check (number between 1 and 8),
  created_at timestamptz not null default now()
);

create table if not exists public.paper_subjects (
  id         uuid primary key default gen_random_uuid(),
  course     text not null references public.paper_courses (code)
               on update cascade on delete cascade,
  semester   integer not null references public.paper_semesters (number)
               on update cascade on delete cascade,
  name       text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (course, semester, name)
);

-- ------------------------------------------------------------
-- papers — the single source of truth
-- ------------------------------------------------------------

create table if not exists public.papers (
  id            uuid primary key default gen_random_uuid(),
  course        text not null check (char_length(course) between 1 and 20),
  year          integer check (year between 2000 and 2100),
  semester      integer not null check (semester between 1 and 8),
  subject       text not null check (char_length(subject) between 1 and 80),
  title         text not null check (char_length(title) between 3 and 180),
  kind          text not null default 'pyq' check (kind in ('pyq', 'syllabus')),
  type          text not null check (type in ('file', 'drive')),
  storage_path  text,
  drive_url     text,
  status        text not null default 'pending'
                  check (status in ('published', 'pending', 'rejected', 'draft')),
  created_by    uuid references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  -- A PYQ always has a year. A syllabus is not tied to an exam year.
  constraint papers_year_shape check (
    (kind = 'pyq' and year is not null) or
    (kind = 'syllabus' and year is null)
  ),

  -- A file paper has no Drive URL. A Drive paper has no uploaded file.
  constraint papers_source_shape check (
    (type = 'file' and storage_path is not null and drive_url is null) or
    (type = 'drive' and drive_url is not null and storage_path is null)
  )
);

create index if not exists papers_public_route_idx
  on public.papers (course, year desc, semester, subject, kind)
  where status = 'published';
create index if not exists papers_status_created_idx
  on public.papers (status, created_at desc);
create index if not exists papers_creator_idx
  on public.papers (created_by);
create index if not exists papers_kind_status_idx
  on public.papers (kind, status);

-- ------------------------------------------------------------
-- saved papers + rejection reasons
-- ------------------------------------------------------------

create table if not exists public.saved_papers (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  paper_id   uuid not null references public.papers (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, paper_id)
);

create index if not exists saved_papers_paper_idx
  on public.saved_papers (paper_id);

create table if not exists public.paper_rejections (
  id         uuid primary key default gen_random_uuid(),
  paper_id   uuid not null references public.papers (id) on delete cascade,
  reason     text not null check (char_length(reason) between 3 and 240),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists paper_rejections_paper_idx
  on public.paper_rejections (paper_id, created_at desc);

-- ------------------------------------------------------------
-- triggers
-- ------------------------------------------------------------

create or replace function public.papers_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists papers_touch on public.papers;
create trigger papers_touch
  before update on public.papers
  for each row execute function public.papers_touch();

-- Keep the public pickers in sync with whatever a paper needs. This also lets
-- a normal submission use a brand-new subject without an admin pre-creating it.
create or replace function public.papers_sync_taxonomy()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.paper_courses (code, name)
  values (trim(new.course), trim(new.course))
  on conflict (code) do nothing;

  if new.year is not null then
    insert into public.paper_years (year) values (new.year)
    on conflict (year) do nothing;
  end if;

  insert into public.paper_semesters (number) values (new.semester)
  on conflict (number) do nothing;

  insert into public.paper_subjects (course, semester, name)
  values (trim(new.course), new.semester, trim(new.subject))
  on conflict (course, semester, name) do nothing;

  return new;
end;
$$;

drop trigger if exists papers_sync_taxonomy on public.papers;
create trigger papers_sync_taxonomy
  after insert or update of course, year, semester, subject on public.papers
  for each row execute function public.papers_sync_taxonomy();

-- ------------------------------------------------------------
-- row level security
-- ------------------------------------------------------------

alter table public.paper_courses enable row level security;
alter table public.paper_years enable row level security;
alter table public.paper_semesters enable row level security;
alter table public.paper_subjects enable row level security;
alter table public.papers enable row level security;
alter table public.saved_papers enable row level security;
alter table public.paper_rejections enable row level security;

-- taxonomy: everyone reads, only admin writes
drop policy if exists "everyone reads paper courses" on public.paper_courses;
create policy "everyone reads paper courses"
  on public.paper_courses for select
  to anon, authenticated
  using (true);

drop policy if exists "admins manage paper courses" on public.paper_courses;
create policy "admins manage paper courses"
  on public.paper_courses for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "everyone reads paper years" on public.paper_years;
create policy "everyone reads paper years"
  on public.paper_years for select
  to anon, authenticated
  using (true);

drop policy if exists "admins manage paper years" on public.paper_years;
create policy "admins manage paper years"
  on public.paper_years for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "everyone reads paper semesters" on public.paper_semesters;
create policy "everyone reads paper semesters"
  on public.paper_semesters for select
  to anon, authenticated
  using (true);

drop policy if exists "admins manage paper semesters" on public.paper_semesters;
create policy "admins manage paper semesters"
  on public.paper_semesters for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "everyone reads paper subjects" on public.paper_subjects;
create policy "everyone reads paper subjects"
  on public.paper_subjects for select
  to anon, authenticated
  using (true);

drop policy if exists "admins manage paper subjects" on public.paper_subjects;
create policy "admins manage paper subjects"
  on public.paper_subjects for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- papers: published is public; a submitter sees their own; staff sees all
drop policy if exists "published papers are public" on public.papers;
create policy "published papers are public"
  on public.papers for select
  to anon, authenticated
  using (
    status = 'published'
    or created_by = (select auth.uid())
    or (select public.is_moderator())
  );

drop policy if exists "members submit pending papers" on public.papers;
create policy "members submit pending papers"
  on public.papers for insert
  to authenticated
  with check (
    created_by = (select auth.uid())
    and not public.is_banned()
    and (status = 'pending' or (select public.is_admin()))
  );

drop policy if exists "staff edit papers" on public.papers;
create policy "staff edit papers"
  on public.papers for update
  to authenticated
  using ((select public.is_moderator()))
  with check ((select public.is_moderator()));

drop policy if exists "staff delete queue papers" on public.papers;
create policy "staff delete queue papers"
  on public.papers for delete
  to authenticated
  using (
    (select public.is_admin())
    or ((select public.is_moderator()) and status in ('pending', 'rejected'))
  );

-- saved papers
drop policy if exists "members read their saved papers" on public.saved_papers;
create policy "members read their saved papers"
  on public.saved_papers for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "members save papers" on public.saved_papers;
create policy "members save papers"
  on public.saved_papers for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and not public.is_banned()
    and exists (
      select 1 from public.papers p
      where p.id = paper_id and p.status = 'published'
    )
  );

drop policy if exists "members unsave papers" on public.saved_papers;
create policy "members unsave papers"
  on public.saved_papers for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- rejection reasons: submitter + staff
drop policy if exists "submitters and staff read rejection reasons" on public.paper_rejections;
create policy "submitters and staff read rejection reasons"
  on public.paper_rejections for select
  to authenticated
  using (
    (select public.is_moderator())
    or exists (
      select 1 from public.papers p
      where p.id = paper_id and p.created_by = (select auth.uid())
    )
  );

drop policy if exists "staff write rejection reasons" on public.paper_rejections;
create policy "staff write rejection reasons"
  on public.paper_rejections for insert
  to authenticated
  with check (
    (select public.is_moderator())
    and created_by = (select auth.uid())
  );

-- ------------------------------------------------------------
-- table grants
-- ------------------------------------------------------------

grant select on public.paper_courses, public.paper_years,
  public.paper_semesters, public.paper_subjects, public.papers
  to anon, authenticated;

grant insert, update, delete on public.papers to authenticated;
grant insert, update, delete on public.paper_courses, public.paper_years,
  public.paper_semesters, public.paper_subjects to authenticated;

grant select, insert, delete on public.saved_papers to authenticated;
grant select, insert on public.paper_rejections to authenticated;
grant all on public.paper_courses, public.paper_years, public.paper_semesters,
  public.paper_subjects, public.papers, public.saved_papers,
  public.paper_rejections to service_role;

-- ------------------------------------------------------------
-- storage: one private bucket, published files are readable
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pyq-files', 'pyq-files', false, 26214400, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = 26214400,
      allowed_mime_types = array['application/pdf'];

drop policy if exists "published paper files are readable" on storage.objects;
create policy "published paper files are readable"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'pyq-files'
    and (
      exists (
        select 1 from public.papers p
        where p.storage_path = storage.objects.name
          and (
            p.status = 'published'
            or p.created_by = (select auth.uid())
            or (select public.is_moderator())
          )
      )
    )
  );

drop policy if exists "signed-in members upload paper files" on storage.objects;
create policy "signed-in members upload paper files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'pyq-files'
    and (select auth.uid()) is not null
    and not public.is_banned()
  );

drop policy if exists "owners and staff replace paper files" on storage.objects;
create policy "owners and staff replace paper files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'pyq-files'
    and (
      owner_id = (select auth.uid())::text
      or (select public.is_moderator())
    )
  )
  with check (
    bucket_id = 'pyq-files'
    and (
      owner_id = (select auth.uid())::text
      or (select public.is_moderator())
    )
  );

drop policy if exists "owners and staff delete paper files" on storage.objects;
create policy "owners and staff delete paper files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'pyq-files'
    and (
      owner_id = (select auth.uid())::text
      or (select public.is_moderator())
    )
  );

-- ------------------------------------------------------------
-- reference data
-- ------------------------------------------------------------

insert into public.paper_courses (code, name) values
  ('BA', 'BA'),
  ('BSc', 'BSc'),
  ('BCom', 'BCom')
on conflict (code) do nothing;

insert into public.paper_years (year)
select generate_series(2023, 2026)
on conflict (year) do nothing;

insert into public.paper_semesters (number)
select generate_series(1, 6)
on conflict (number) do nothing;

insert into public.paper_subjects (course, semester, name)
select c.code, s.number, subj_name.name
from (values
  ('BA', array['Bengali', 'English', 'History', 'Political Science', 'Sociology']),
  ('BA', array['Bengali', 'English', 'Education', 'History', 'Political Science', 'Sociology']),
  ('BSc', array['Physics', 'Chemistry', 'Mathematics', 'Botany', 'Zoology']),
  ('BCom', array['Accountancy', 'Business Studies', 'Economics', 'Commercial Law', 'Statistics'])
) as subj(course, names)
join public.paper_courses c on c.code = subj.course
cross join public.paper_semesters s
cross join lateral unnest(subj.names) as subj_name(name)
where
  -- Education starts in semester 3 for BA; Statistics starts in semester 3 for BCom.
  (subj_name.name <> 'Education' or (subj.course = 'BA' and s.number >= 3))
  and (subj_name.name <> 'Statistics' or (subj.course = 'BCom' and s.number >= 3))
on conflict (course, semester, name) do nothing;

-- The member directory exposes auth email addresses. Only admin needs it;
-- moderators work the paper queue and must not read the user list.
create or replace function public.list_members()
returns table (
  id uuid,
  email text,
  display_name text,
  avatar_url text,
  role public.user_role,
  banned boolean,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, u.email::text, p.display_name, p.avatar_url, p.role,
         p.banned, p.created_at
  from public.profiles p
  join auth.users u on u.id = p.id
  where public.is_admin()
  order by p.created_at desc;
$$;

revoke all on function public.list_members() from public, anon;
grant execute on function public.list_members() to authenticated;
