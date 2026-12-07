import { supabase, type DbTopic } from "./supabase";

const SELECT =
  "*, author:profiles!topics_author_id_fkey(id, display_name, avatar_url, role)";

/** `replies.topic_id` is text (seed threads use ids like `t-101`), so there is
 *  no foreign key for PostgREST to embed a count through. Count them in one
 *  extra round-trip instead. */
async function withReplyCounts(rows: DbTopic[]): Promise<DbTopic[]> {
  if (rows.length === 0) return rows;
  const ids = rows.map((row) => row.id);
  const { data } = await supabase
    .from("replies")
    .select("topic_id")
    .in("topic_id", ids);
  if (!data) return rows;
  const counts = new Map<string, number>();
  for (const row of data as { topic_id: string }[]) {
    counts.set(row.topic_id, (counts.get(row.topic_id) ?? 0) + 1);
  }
  return rows.map((row) => ({
    ...row,
    replies: [{ count: counts.get(row.id) ?? 0 }],
  }));
}

/** Discussions are newest first. Failed reads return an empty list so the
 *  seeded forum index still renders if the community tables are unavailable. */
export async function fetchForumTopics(forumSlug: string): Promise<DbTopic[]> {
  const { data, error } = await supabase
    .from("topics")
    .select(SELECT)
    .eq("forum_slug", forumSlug)
    .order("created_at", { ascending: false })
    .limit(60);
  if (error || !data) return [];
  return withReplyCounts(data as unknown as DbTopic[]);
}

export async function fetchLatestTopics(limit = 6): Promise<DbTopic[]> {
  const { data, error } = await supabase
    .from("topics")
    .select(SELECT)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return withReplyCounts(data as unknown as DbTopic[]);
}

export async function fetchTopic(id: string): Promise<DbTopic | null> {
  const { data, error } = await supabase
    .from("topics")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const [withCounts] = await withReplyCounts([data as unknown as DbTopic]);
  return withCounts ?? null;
}

export async function searchTopics(term: string): Promise<DbTopic[]> {
  const needle = `%${term.replace(/[%_\\]/g, "\\$&")}%`;
  const [byTitle, byBody] = await Promise.all([
    supabase
      .from("topics")
      .select(SELECT)
      .ilike("title", needle)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("topics")
      .select(SELECT)
      .ilike("body", needle)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);
  const merged = new Map<string, DbTopic>();
  for (const row of [
    ...((byTitle.data ?? []) as unknown as DbTopic[]),
    ...((byBody.data ?? []) as unknown as DbTopic[]),
  ]) {
    merged.set(row.id, row);
  }
  return withReplyCounts([...merged.values()]);
}

export function replyCount(topic: DbTopic): number {
  return topic.replies?.[0]?.count ?? 0;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}
