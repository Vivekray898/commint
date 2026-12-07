# Supabase setup — commint panels

The app expects the schema in [`migrations/0001_init.sql`](./migrations/0001_init.sql)
on the linked project (`ifggfrzafyzmmtheulhh`). It has already been applied to
that project; the steps below are for re-provisioning or a fresh clone.

## 1. Apply the schema

Paste the whole migration into **Supabase Dashboard → SQL Editor → New query**
and run it once on a fresh project.

It creates:

| object | purpose |
| --- | --- |
| `profiles` | one row per Google account, with `role` (`user`/`moderator`/`admin`) and `banned` |
| `replies` | live replies on seeded topics, with `hidden` moderation flag |
| `reports` | member reports against topics and replies |
| `topic_flags` | pin / lock state per topic |
| `mod_log` | audit trail written by staff actions |
| `site_settings` | admin-editable announcement banner |
| `list_members()` | directory that joins `auth.users.email`; staff see everyone, members see only their own row |
| `is_moderator()` / `is_admin()` / `is_banned()` | role checks used by RLS |

Every ability is enforced by Row Level Security, not just hidden in the UI.

## 2. Google sign-in

Google is already enabled for this project (`/auth/v1/settings` reports
`google: true`). Confirm these two dashboard values before testing:

**Authentication → URL Configuration**

- Site URL: `http://localhost:5173`
- Redirect URLs: `http://localhost:5173/**`

The sign-in button requests `redirectTo = <origin>/panel`, so the `/panel`
path must be covered by the wildcard.

**Authentication → Providers → Google** — Client ID and secret present.

## 3. Make yourself the first admin

`royb24898@gmail.com` is already provisioned as an admin. For another account,
sign in with Google once, then run this in the SQL editor:

```sql
update public.profiles p
   set role = 'admin'
  from auth.users u
 where u.id = p.id
   and u.email = 'you@example.com';
```

Reload the site. The account menu now offers **Admin Panel**. Promote
moderators the same way with `role = 'moderator'`.

## Role abilities

| Ability | user | moderator | admin |
| --- | :-: | :-: | :-: |
| Read topics / post & edit own replies | ✓ | ✓ | ✓ |
| Report content | ✓ | ✓ | ✓ |
| Edit display name | ✓ | ✓ | ✓ |
| Hide / restore / delete any reply |  | ✓ | ✓ |
| Resolve / dismiss reports |  | ✓ | ✓ |
| Pin / lock topics |  | ✓ | ✓ |
| Staff member directory |  | ✓ | ✓ |
| Change roles, suspend accounts |  |  | ✓ |
| Edit the site banner |  |  | ✓ |
| Read the moderation log |  | ✓ | ✓ |

Suspending an account blocks replies and reports through RLS; staff roles are
also stripped of moderator power while suspended (`is_moderator()` returns
false for banned profiles).

## Local check

```bash
npm run dev          # http://127.0.0.1:5173
npm run build        # type-check + production bundle
```

`.env.local` must keep `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the Vite config exposes the
`NEXT_PUBLIC_` namespace). The service-role key stays out of the browser.
