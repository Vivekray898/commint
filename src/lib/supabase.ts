import { createClient } from "@supabase/supabase-js";

// Vite exposes NEXT_PUBLIC_* through the envPrefix set in vite.config.ts.
// The service role key deliberately has no public prefix and never lands here.
const url = import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined;
const key = (import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) as string | undefined;

if (!url || !key) {
  throw new Error(
    "Supabase env missing — set NEXT_PUBLIC_SUPABASE_URL and " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local"
  );
}

export const supabase = createClient(url, key);

// ------------------------------------------------------------
// row shapes
// ------------------------------------------------------------

export type Role = "user" | "moderator" | "admin";

export type Profile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  role: Role;
  banned: boolean;
  bio: string;
  created_at: string;
};

/** Staff-only directory row (public.profiles + auth.users.email via RPC). */
export type MemberRow = Profile & { email: string | null };

/** A discussion started by a member (stored in public.topics). */
export type DbTopic = {
  id: string;
  category_slug: string;
  forum_slug: string;
  author_id: string;
  title: string;
  body: string;
  views: number;
  created_at: string;
  updated_at: string;
  author?: Pick<Profile, "id" | "display_name" | "avatar_url" | "role">;
  replies?: { count: number }[];
};

export type Bookmark = {
  user_id: string;
  topic_id: string;
  created_at: string;
};

export type Reply = {
  id: string;
  topic_id: string;
  author_id: string;
  body: string;
  hidden: boolean;
  created_at: string;
  updated_at: string;
  author?: Pick<Profile, "id" | "display_name" | "avatar_url" | "role">;
};

export type Report = {
  id: string;
  reporter_id: string;
  target_type: "topic" | "reply";
  target_id: string;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
  resolved_by: string | null;
  resolved_at: string | null;
  reporter?: Pick<Profile, "id" | "display_name">;
};

export type TopicFlag = {
  topic_id: string;
  pinned: boolean;
  locked: boolean;
  updated_by: string | null;
  updated_at: string;
};

export type ModLogEntry = {
  id: string;
  actor_id: string;
  action: string;
  target_type: string;
  target_id: string;
  detail: string | null;
  created_at: string;
  actor?: Pick<Profile, "id" | "display_name" | "avatar_url">;
};

export type SiteSetting = {
  key: string;
  value: string;
  updated_at: string;
};

export const ROLE_RANK: Record<Role, number> = {
  user: 0,
  moderator: 1,
  admin: 2,
};
