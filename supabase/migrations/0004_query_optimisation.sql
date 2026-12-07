-- Query optimisation for the paper library.
--
-- One call now returns the whole taxonomy plus pre-aggregated published counts.
-- Public pages never download the papers table just to count cards, and cards
-- never trigger a query each.

-- Matches public list filters and the meta counts exactly. The previous partial
-- route index starts with `course`, which cannot serve a "kind + all courses"
-- aggregate efficiently.
create index if not exists papers_public_filter_idx
  on public.papers (status, kind, course, year, semester, subject);

-- Newest-first public/admin lists.
create index if not exists papers_status_created_idx
  on public.papers (status, created_at desc);

-- Cheap server-side search. `%term%` cannot use a btree, so use trigram indexes
-- for the two fields the search box queries (title and subject).
create extension if not exists pg_trgm;

create index if not exists papers_title_trgm_idx
  on public.papers using gin (title gin_trgm_ops);

create index if not exists papers_subject_trgm_idx
  on public.papers using gin (subject gin_trgm_ops);

create or replace function public.paper_library_meta()
returns jsonb
language sql
stable
set search_path = ''
as $function$
  with published as (
    select kind, course, year, semester, subject
    from public.papers
    where status = 'published'
  ),
  course_counts as (
    select kind, course, count(*)::int as n
    from published
    group by kind, course
  ),
  year_counts as (
    select kind, course, year, count(*)::int as n
    from published
    where year is not null
    group by kind, course, year
  ),
  semester_counts as (
    select kind, course, year, semester, count(*)::int as n
    from published
    group by kind, course, year, semester
  ),
  subject_counts as (
    select kind, course, year, semester, subject, count(*)::int as n
    from published
    group by kind, course, year, semester, subject
  ),
  totals as (
    select
      count(*) filter (where kind = 'pyq')::int as papers,
      count(*) filter (where kind = 'syllabus')::int as syllabus
    from published
  )
  select jsonb_build_object(
    'courses', (
      select coalesce(
        jsonb_agg(
          jsonb_build_object('code', c.code, 'name', c.name)
          order by c.code
        ),
        '[]'::jsonb
      )
      from public.paper_courses c
    ),
    'years', (
      select coalesce(
        jsonb_agg(jsonb_build_object('year', y.year) order by y.year),
        '[]'::jsonb
      )
      from public.paper_years y
    ),
    'semesters', (
      select coalesce(
        jsonb_agg(jsonb_build_object('number', s.number) order by s.number),
        '[]'::jsonb
      )
      from public.paper_semesters s
    ),
    'subjects', (
      select coalesce(
        jsonb_agg(
          jsonb_build_object(
            'id', s.id,
            'course', s.course,
            'semester', s.semester,
            'name', s.name
          )
          order by s.name
        ),
        '[]'::jsonb
      )
      from public.paper_subjects s
    ),
    'counts', jsonb_build_object(
      'courses', (
        select coalesce(
          jsonb_agg(
            jsonb_build_object('kind', kind, 'course', course, 'count', n)
            order by kind, course
          ),
          '[]'::jsonb
        )
        from course_counts
      ),
      'years', (
        select coalesce(
          jsonb_agg(
            jsonb_build_object(
              'kind', kind,
              'course', course,
              'year', year,
              'count', n
            )
            order by kind, course, year
          ),
          '[]'::jsonb
        )
        from year_counts
      ),
      'semesters', (
        select coalesce(
          jsonb_agg(
            jsonb_build_object(
              'kind', kind,
              'course', course,
              'year', year,
              'semester', semester,
              'count', n
            )
            order by kind, course, year, semester
          ),
          '[]'::jsonb
        )
        from semester_counts
      ),
      'subjects', (
        select coalesce(
          jsonb_agg(
            jsonb_build_object(
              'kind', kind,
              'course', course,
              'year', year,
              'semester', semester,
              'subject', subject,
              'count', n
            )
            order by kind, course, year, semester, subject
          ),
          '[]'::jsonb
        )
        from subject_counts
      )
    ),
    'stats', (
      select jsonb_build_object(
        'papers', papers,
        'syllabus', syllabus
      )
      from totals
    )
  );
$function$;

revoke all on function public.paper_library_meta() from public;
grant execute on function public.paper_library_meta() to anon, authenticated;

-- Admin dashboard: one aggregate instead of loading every paper.
create or replace function public.paper_admin_stats()
returns jsonb
language sql
stable
set search_path = ''
as $function$
  select jsonb_build_object(
    'total', count(*)::int,
    'pending', count(*) filter (where status = 'pending')::int,
    'published', count(*) filter (where status = 'published')::int,
    'pendingToday', count(*) filter (
      where status = 'pending'
        and created_at >= date_trunc('day', now())
    )::int
  )
  from public.papers;
$function$;

revoke all on function public.paper_admin_stats() from public;
grant execute on function public.paper_admin_stats() to authenticated;
