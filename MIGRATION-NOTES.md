# Paper library migration — notes

Date: 2026-12-07  
Project: `ifggfrzafyzmmtheulhh` (live Supabase)  
Scope: one paper library for PYQs + syllabus, plus admin / moderator / user panels in the same library UI.

## 1. What was wrong before

- Public PYQ and syllabus pages read from local `src/data/pyqs.ts` and `public/papers/demo-paper.pdf`, so adding a paper needed a code change and redeploy.
- Forum had duplicate paper entry points: `Previous Year Question Papers` and a separate `Syllabus & Time` category.
- There was no single `papers` table and no storage bucket for paper PDFs.
- Panels had their own dashboard-style pages and old forum PYQ sections.

## 2. Backup taken before changes

Folder: `backups/2026-12-07_pre_papers/`

Contains JSON exports and schema inventory for the pre-existing data:

- `profiles.json`
- `site_settings.json`
- `topics.json`
- `replies.json`
- `bookmarks.json`
- `topic_flags.json`
- `reports.json`
- `mod_log.json`
- `columns.txt`
- `policies.txt`
- `functions.txt`
- `buckets.txt`
- `counts.txt`
- `legacy/pyqs.ts` (old local paper data)
- `legacy/demo-paper.pdf` (old local paper file)

`pg_dump` could not be used because the local client is 15.19 and the server is 17.12. The backup above was taken with `psql` JSON exports and schema queries instead.

## 3. Supabase changes (all in `supabase/migrations/0003_paper_library.sql`)

### New tables

| Table | Purpose |
| --- | --- |
| `paper_courses` | Course picker (`BA`, `BSc`, `BCom`, …) |
| `paper_years` | Exam year picker |
| `paper_semesters` | Semester picker (1–8) |
| `paper_subjects` | Subject picker per course + semester |
| `papers` | Single source of truth for PYQ + syllabus papers |
| `saved_papers` | User's saved papers |
| `paper_rejections` | Short Hinglish rejection reasons |

### `papers` columns

`id, course, year, semester, subject, title, kind, type, storage_path, drive_url, status, created_by, created_at, updated_at`

- `kind`: `pyq` | `syllabus`
- `type`: `file` | `drive`
- `status`: `published` | `pending` | `rejected` | `draft`
- Shape checks:
  - PYQ always has `year`; syllabus has `year = null`.
  - `file` has `storage_path` and no `drive_url`.
  - `drive` has `drive_url` and no `storage_path`.

### Triggers + functions

- `papers_touch()` updates `updated_at` on every edit.
- `papers_sync_taxonomy()` auto-adds missing course / year / semester / subject when a paper is inserted or moved, so a normal submission never needs an admin to pre-create a subject.
- Existing helpers `is_admin()`, `is_moderator()`, `is_banned()` are reused; `auth.uid()` is called as `(select auth.uid())` in policies.

### RLS (row level security)

Papers:

- Anyone (including signed-out visitors) can read `status = 'published'`.
- A signed-in member can read their own rows (pending, rejected, draft).
- Moderator + admin can read all rows.
- A signed-in, non-banned member can insert only their own row with `status = 'pending'`; admin can insert any status.
- Moderator + admin can update papers (edit, publish, unpublish, reject).
- Admin can delete any paper.
- Moderator can delete only `pending` / `rejected` queue papers, as required by the moderator screen.

Taxonomy:

- Everyone can read courses, years, semesters, subjects.
- Only admin can add / edit / delete them.

Member directory:

- `list_members()` is now admin-only. Moderators never receive member emails or the user list; the moderator screen only has the paper queue.

Saved papers:

- Members can read, save, and unsave only their own rows.
- A paper can be saved only while it is published.

Rejection reasons:

- The submitter and staff can read the reason.
- Only staff can add a reason, and `created_by` must be the staff member.

### Storage

- One bucket only: `pyq-files` (private, PDF only, 25 MB limit).
- Upload allowed for signed-in, non-banned users.
- Read allowed for published files; owner and staff can read their own / queue files.
- Replace and delete allowed for the file owner and staff.
- App stores a storage path, never a permanent public URL. The paper page creates a 1-hour signed URL.
- Path format: `course/year/semester/subject/filename`  
  Example: `ba/2025/sem-5/english/paper.pdf`  
  Syllabus uses `course/syllabus/semester/subject/filename`.

### Seed reference data

- Courses: `BA`, `BSc`, `BCom`
- Years: 2023–2026
- Semesters: 1–6
- 92 starter subjects across the three courses.

No existing table, column, function, or bucket was dropped. The live project had no old `papers` table or paper storage bucket to migrate.

## 4. Removed / redirected legacy paper paths

| Old | New |
| --- | --- |
| `/forum/previous-papers` | `/pyqs` (redirect) |
| `/forum/course-outlines` | `/syllabus` (redirect) |
| `/category/syllabus` | `/syllabus` (redirect) |
| `/panel/admin` | `/admin` (redirect) |
| `/panel/moderator` | `/moderator` (redirect) |

Removed:

- `src/data/pyqs.ts` (old local paper data; archived in backup)
- `public/papers/demo-paper.pdf` (old local PDF; archived in backup)
- `src/pages/panel/shared.tsx` (old panel layout)
- Forum seed entries for `Previous Year Question Papers` and `Syllabus & Time`
- Old panel menus / buttons for paper categories
- “Start discussion” / “Ask question” actions from the paper library

The general forum remains for non-paper topics. The paper library never asks for login just to read or open a paper.

## 5. Panel routes

Admin only:

- `/admin` — hub, total / pending / published counts
- `/admin/papers` — all papers, search + course / year / semester filters
- `/admin/new` — add paper
- `/admin/:paperId/edit` — edit paper
- `/admin/users` — members; only “Moderator” / “Admin” role changes
- `/admin/options` — add course / year / semester / subject

Moderator only:

- `/moderator` — pending queue; approve, reject with reason, edit, delete
- `/moderator/:paperId/edit` — edit queue paper

Signed-in user:

- `/panel` — saved papers, own submissions, statuses and rejection reasons
- `/panel/submit` — submit a paper as pending

Guards: `RequireRole min="admin"`, `RequireRole min="moderator"`, `RequireAuth`. A normal user or moderator opening `/admin` is redirected to `/panel`; a moderator cannot change roles because the profiles policy and `profiles_guard` allow only admin.

## 6. Live checks done

- Admin add (Drive) → row appears on public subject page immediately with `target="_blank"`.
- Admin edit title + Drive URL → public page shows the new title / link immediately.
- Admin unpublish → paper disappears from public page.
- Admin delete (uploaded PDF) → row gone, storage object gone, `/paper/:id` shows “paper nahi mila”.
- PDF upload path stored under `ba/2025/sem-5/english/…`; signed URL returned `200 application/pdf`.
- User submit → status `pending`, hidden publicly, appears in `/panel` as Pending.
- Moderator approve → appears publicly.
- Moderator reject with “Galat link hai” → hidden publicly; user panel shows `Reason: Galat link hai`.
- Normal user blocked from `/admin` and `/moderator`.
- Moderator blocked from `/admin`; direct role PATCH with moderator JWT updated 0 rows.
- Admin role change via `/admin/users` changed a test user to Moderator; restored afterwards.
- Admin add year via `/admin/options` appeared immediately in the form.
- Save / unsave paper worked and `/panel` saved count updated.
- `npx tsc -b --pretty false` clean; `npx vite build` succeeds.

All temporary QA users, test papers, and test storage objects were deleted after testing. Live data now contains only the production admin profile and the starter taxonomy; there are no fake demo papers.

## 7. Rollback

If this needs to be undone:

1. Restore the files in `backups/2026-12-07_pre_papers/legacy/`.
2. Restore the seed changes from git.
3. Drop the new objects in this order:
   `paper_rejections`, `saved_papers`, `papers`, `paper_subjects`, `paper_semesters`, `paper_years`, `paper_courses`.
4. Delete the `pyq-files` bucket and its storage policies.

The old forum data is in the backup JSON files; the live forum had no rows at migration time.
