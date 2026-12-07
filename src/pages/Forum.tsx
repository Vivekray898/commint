import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import { timeAgo } from "../lib/format";
import { isFollowing, toggleFollowing } from "../lib/following";
import { fetchForumTopics, replyCount } from "../lib/topics";
import { supabase, type DbTopic, type TopicFlag } from "../lib/supabase";
import { findForum, fmtCount, type Member } from "../seed";

const PAGE_SIZE = 10;
type SortKey = "recent" | "views" | "replies" | "title";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "recent", label: "Most recent" },
  { key: "views", label: "Most viewed" },
  { key: "replies", label: "Most replies" },
  { key: "title", label: "Title A–Z" },
];

type Row = {
  id: string;
  title: string;
  prefix?: string;
  replies: number;
  views: number;
  startedLabel: string;
  lastLabel: string;
  lastAuthor?: Member;
  author: { name: string; color?: string; avatar_url?: string | null };
  isNew: boolean;
  createdAt?: number;
};

export default function Forum() {
  const { slug } = useParams<{ slug: string }>();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState<SortKey>("recent");
  const [filter, setFilter] = useState<"all" | "unanswered">("all");
  const [following, setFollowing] = useState(() =>
    slug ? isFollowing(slug) : false
  );
  const [dbTopics, setDbTopics] = useState<DbTopic[]>([]);
  const [flags, setFlags] = useState<Record<string, TopicFlag>>({});

  const match = slug ? findForum(slug) : undefined;

  useEffect(() => {
    if (slug) setFollowing(isFollowing(slug));
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    fetchForumTopics(slug).then((rows) => {
      if (alive) setDbTopics(rows);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  const allIds = useMemo(() => {
    if (!match) return [];
    return [...match.forum.topics.map((topic) => topic.id), ...dbTopics.map((t) => t.id)];
  }, [match, dbTopics]);

  useEffect(() => {
    if (allIds.length === 0) return;
    let alive = true;
    supabase
      .from("topic_flags")
      .select("*")
      .in("topic_id", allIds)
      .then(({ data }) => {
        if (!alive || !data) return;
        const next: Record<string, TopicFlag> = {};
        for (const row of data as TopicFlag[]) next[row.topic_id] = row;
        setFlags(next);
      });
    return () => {
      alive = false;
    };
  }, [allIds]);

  const page = Math.max(1, Number(params.get("page") ?? "1") || 1);

  const rows = useMemo<Row[]>(() => {
    if (!match) return [];
    const seeded: Row[] = match.forum.topics.map((topic) => {
      const lastPost = topic.posts[topic.posts.length - 1];
      return {
        id: topic.id,
        title: topic.title,
        prefix: topic.prefix,
        replies: Math.max(0, topic.posts.length - 1),
        views: topic.views,
        startedLabel: topic.started,
        lastLabel: topic.lastTime,
        lastAuthor: lastPost?.author,
        author: { name: topic.starter.name, color: topic.starter.color },
        isNew: false,
      };
    });

    const live: Row[] = dbTopics.map((topic) => ({
      id: topic.id,
      title: topic.title,
      replies: replyCount(topic),
      views: topic.views,
      startedLabel: timeAgo(topic.created_at),
      lastLabel: timeAgo(topic.created_at),
      author: {
        name: topic.author?.display_name ?? "Member",
        avatar_url: topic.author?.avatar_url,
      },
      isNew: Date.now() - new Date(topic.created_at).getTime() < 86400000,
      createdAt: new Date(topic.created_at).getTime(),
    }));

    const merged = [...live, ...seeded].filter((row) =>
      filter === "unanswered" ? row.replies === 0 : true
    );

    merged.sort((a, b) => {
      const aPinned = flags[a.id]?.pinned ? 1 : 0;
      const bPinned = flags[b.id]?.pinned ? 1 : 0;
      if (aPinned !== bPinned) return bPinned - aPinned;
      if (sort === "views") return b.views - a.views;
      if (sort === "replies") return b.replies - a.replies;
      if (sort === "title") return a.title.localeCompare(b.title);
      return (b.createdAt ?? 0) - (a.createdAt ?? 0);
    });

    return merged;
  }, [match, dbTopics, sort, filter, flags]);

  if (!match) {
    return (
      <div className="emptyPage">
        <Breadcrumbs trail={[{ label: "Home", to: "/" }]} />
        <div className="emptyState">
          <span className="emptyState_icon">
            <Icon name="compass" size={28} />
          </span>
          <h1>That forum doesn&apos;t exist</h1>
          <p>It may have been renamed or merged into another space.</p>
          <Link to="/" className="button button--primary">
            Back to all forums
          </Link>
        </div>
      </div>
    );
  }

  const { category, forum } = match;
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const setPage = (next: number) => {
    const search = new URLSearchParams(params);
    if (next <= 1) search.delete("page");
    else search.set("page", String(next));
    setParams(search, { replace: true });
  };

  const trail = [
    { label: "Home", to: "/" },
    { label: category.name, to: `/category/${category.slug}` },
    { label: forum.name, to: `/forum/${forum.slug}` },
  ];

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="forumHeader">
        <span
          className="forumGlyph forumGlyph--lg"
          style={{ background: forum.color }}
          aria-hidden="true"
        >
          {forum.glyph}
        </span>
        <div className="forumHeader_text">
          <span className="eyebrow">
            <Link to={`/category/${category.slug}`}>{category.name}</Link>
          </span>
          <h1>{forum.name}</h1>
          <p>{forum.description}</p>
          <div className="forumHeader_meta">
            <span>
              <strong>{rows.length}</strong> discussions
            </span>
            <span>
              <Icon name="activity" size={15} /> Active this week
            </span>
            <span>
              <Icon name="shield" size={15} /> Moderated by the community team
            </span>
          </div>
        </div>
        <div className="forumHeader_actions">
          <button
            type="button"
            className={`button ${following ? "button--soft" : "button--ghost"}`}
            aria-pressed={following}
            onClick={() => setFollowing(toggleFollowing(forum.slug))}
          >
            <Icon name="bell" size={17} />
            {following ? "Following" : "Follow"}
          </button>
          <Link className="button button--primary" to={`/new?forum=${forum.slug}`}>
            <Icon name="plus" size={18} />
            New discussion
          </Link>
        </div>
      </header>

      <div className="forumToolbar">
        <div className="segmented" role="tablist" aria-label="Filter discussions">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={filter === "all" ? "is-active" : ""}
            onClick={() => setFilter("all")}
          >
            All discussions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "unanswered"}
            className={filter === "unanswered" ? "is-active" : ""}
            onClick={() => setFilter("unanswered")}
          >
            Unanswered
          </button>
        </div>

        <label className="sortControl">
          <Icon name="filter" size={16} />
          <span>Sort</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            aria-label="Sort discussions"
          >
            {SORTS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="topicList card">
        {visible.length === 0 ? (
          <div className="emptyState emptyState--inline">
            <h2>No discussions here yet</h2>
            <p>Be the first to ask a question or share something useful.</p>
            <Link className="button button--primary" to={`/new?forum=${forum.slug}`}>
              Start a discussion
            </Link>
          </div>
        ) : (
          visible.map((row) => {
            const flag = flags[row.id];
            return (
              <Link className="topicRow" to={`/topic/${row.id}`} key={row.id}>
                <span className="topicRow_avatar">
                  {row.author.avatar_url ? (
                    <img className="avatar avatar--40" src={row.author.avatar_url} alt="" />
                  ) : (
                    <Avatar
                      name={row.author.name}
                      color={row.author.color ?? "#4f46e5"}
                      size={40}
                    />
                  )}
                </span>

                <span className="topicRow_main">
                  <span className="topicRow_topline">
                    {flag?.pinned && (
                      <span className="pill pill--pin">
                        <Icon name="pin" size={12} /> Pinned
                      </span>
                    )}
                    {flag?.locked && (
                      <span className="pill pill--muted">
                        <Icon name="lock" size={12} /> Locked
                      </span>
                    )}
                    {row.isNew && <span className="pill pill--new">New</span>}
                    {row.prefix && <span className="courseTag">{row.prefix}</span>}
                  </span>
                  <strong className="topicRow_title">{row.title}</strong>
                  <span className="topicRow_meta">
                    Started by {row.author.name} · {row.startedLabel}
                  </span>
                </span>

                <span className="topicRow_stats">
                  <span>
                    <strong>{row.replies}</strong>
                    {row.replies === 1 ? "reply" : "replies"}
                  </span>
                  <span>
                    <strong>{fmtCount(row.views)}</strong>
                    {row.views === 1 ? "view" : "views"}
                  </span>
                </span>

                <span className="topicRow_last">
                  {row.lastAuthor && (
                    <Avatar
                      name={row.lastAuthor.name}
                      color={row.lastAuthor.color}
                      size={26}
                    />
                  )}
                  <span>
                    <small>Last reply</small>
                    {row.lastLabel}
                  </span>
                </span>
              </Link>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button
            type="button"
            className="button button--ghost button--sm"
            disabled={current <= 1}
            onClick={() => setPage(current - 1)}
          >
            <Icon name="chevron-left" size={16} /> Previous
          </button>
          <span>
            Page {current} of {totalPages}
          </span>
          <button
            type="button"
            className="button button--ghost button--sm"
            disabled={current >= totalPages}
            onClick={() => setPage(current + 1)}
          >
            Next <Icon name="chevron-right" size={16} />
          </button>
        </nav>
      )}

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
