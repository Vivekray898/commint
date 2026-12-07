import { supabase, type DbTopic } from "./supabase";

const TOPIC_COLUMNS =
  "id,category_slug,forum_slug,author_id,title,body,views,created_at,updated_at";

const SELECT = `${TOPIC_COLUMNS}, author:profiles!topics_author_id_fkey(id, display_name, avatar_url, role)`;

const listCache = new Map<string, DbTopic[]>();
const listInflight = new Map<string, Promise<DbTopic[]>>();
const singleCache = new Map<string, DbTopic | null>();
const singleInflight = new Map<string, Promise<DbTopic | null>>();

/** Call after a topic/reply write so the next read is fresh. */
export function invalidateTopicCache(): void {
  listCache.clear();
  listInflight.clear();
  singleCache.clear();
  singleInflight.clear();
}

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

async function readList(
  key: string,
  run: () => Promise<DbTopic[]>
): Promise<DbTopic[]> {
  const cached = listCache.get(key);
  if (cached) return cached;
  const running = listInflight.get(key);
  if (running) return running;

  const pending = (async () => {
    const rows = await run();
    listCache.set(key, rows);
    return rows;
  })();
  listInflight.set(key, pending);
  try {
    return await pending;
  } finally {
    listInflight.delete(key);
  }
}

/** Discussions are newest first. Failed reads return an empty list so the
 *  seeded forum index still renders if the community tables are unavailable. */
export async function fetchForumTopics(forumSlug: string): Promise<DbTopic[]> {
  return readList(`forum:${forumSlug}`, async () => {
    const { data, error } = await supabase
      .from("topics")
      .select(SELECT)
      .eq("forum_slug", forumSlug)
      .order("created_at", { ascending: false })
      .limit(60);
    if (error || !data) return [];
    return withReplyCounts(data as unknown as DbTopic[]);
  });
}

export async function fetchLatestTopics(limit = 6): Promise<DbTopic[]> {
  return readList(`latest:${limit}`, async () => {
    const { data, error } = await supabase
      .from("topics")
      .select(SELECT)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return withReplyCounts(data as unknown as DbTopic[]);
  });
}

export async function fetchTopic(id: string): Promise<DbTopic | null> {
  if (singleCache.has(id)) return singleCache.get(id) ?? null;
  const running = singleInflight.get(id);
  if (running) return running;

  const pending = (async () => {
    const { data, error } = await supabase
      .from("topics")
      .select(SELECT)
      .eq("id", id)
      .maybeSingle();
    if (error || !data) {
      singleCache.set(id, null);
      return null;
    }
    const [withCounts] = await withReplyCounts([data as unknown as DbTopic]);
    const topic = withCounts ?? null;
    singleCache.set(id, topic);
    return topic;
  })();

  singleInflight.set(id, pending);
  try {
    return await pending;
  } finally {
    singleInflight.delete(id);
  }
}

export async function searchTopics(term: string): Promise<DbTopic[]> {
  const clean = term
    .trim()
    .replace(/[,()%_\\]/g, " ")
    .replace(/\s+/g, " ");
  if (!clean) return [];

  return readList(`search:${clean.toLowerCase()}`, async () => {
    // One request for both title and body instead of two identical scans.
    const { data, error } = await supabase
      .from("topics")
      .select(SELECT)
      .or(`title.ilike.%${clean}%,body.ilike.%${clean}%`)
      .order("created_at", { ascending: false })
      .limit(20);
    if (error || !data) return [];
    return withReplyCounts(data as unknown as DbTopic[]);
  });
}

export function replyCount(topic: DbTopic): number {
  return topic.replies?.[0]?.count ?? 0;
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}
