import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import RolePill from "../components/RolePill";
import { useAuth } from "../auth/AuthProvider";
import { timeAgo } from "../lib/format";
import { fetchTopic } from "../lib/topics";
import {
  ROLE_RANK,
  supabase,
  type DbTopic,
  type Reply,
  type TopicFlag,
} from "../lib/supabase";
import { findCategory, findForum, findTopic, type Member, type Topic as SeedTopic } from "../seed";

function ReportControl({
  targetType,
  targetId,
  onFiled,
}: {
  targetType: "topic" | "reply";
  targetId: string;
  onFiled: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  const file = async (event: FormEvent) => {
    event.preventDefault();
    if (reason.trim().length < 3) return;
    setState("sending");
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return setState("error");
    const { error } = await supabase.from("reports").insert({
      reporter_id: user.id,
      target_type: targetType,
      target_id: targetId,
      reason: reason.trim().slice(0, 1000),
    });
    if (error) return setState("error");
    setState("done");
    setReason("");
    onFiled();
  };

  if (state === "done") {
    return (
      <span className="reportDone">
        <Icon name="check" size={15} /> Reported
      </span>
    );
  }

  if (!open) {
    return (
      <button type="button" className="postAction" onClick={() => setOpen(true)}>
        <Icon name="flag" size={15} /> Report
      </button>
    );
  }

  return (
    <form className="reportForm" onSubmit={file}>
      <textarea
        rows={2}
        value={reason}
        placeholder="What's wrong with this post?"
        onChange={(event) => setReason(event.target.value)}
        autoFocus
      />
      <div className="reportForm_actions">
        <button
          type="submit"
          className="button button--primary button--sm"
          disabled={state === "sending" || reason.trim().length < 3}
        >
          {state === "sending" ? "Sending…" : "Send report"}
        </button>
        <button
          type="button"
          className="button button--ghost button--sm"
          onClick={() => setOpen(false)}
        >
          Cancel
        </button>
        {state === "error" && <span className="formError">Couldn&apos;t send report</span>}
      </div>
    </form>
  );
}

type PostView = {
  id: string;
  name: string;
  color?: string;
  avatarUrl?: string | null;
  role?: "admin" | "moderator" | "user";
  time: string;
  body: string[];
  likes: number;
  db?: Reply;
  mine?: boolean;
};

export default function Topic() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { session, profile } = useAuth();
  const seedMatch = findTopic(slug ?? "");
  const seedId = seedMatch?.topic.id ?? "";

  const [dbTopic, setDbTopic] = useState<DbTopic | null>(null);
  const [loadingTopic, setLoadingTopic] = useState(!seedMatch);
  const [dbReplies, setDbReplies] = useState<Reply[]>([]);
  const [flag, setFlag] = useState<TopicFlag | null>(null);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [topicReported, setTopicReported] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const composer = useRef<HTMLTextAreaElement>(null);

  const topicId = seedId || dbTopic?.id || "";
  const isMod = ROLE_RANK[profile?.role ?? "user"] >= ROLE_RANK.moderator;

  useEffect(() => {
    if (seedId) {
      setLoadingTopic(false);
      setDbTopic(null);
      return;
    }
    let alive = true;
    setLoadingTopic(true);
    fetchTopic(slug ?? "").then((row) => {
      if (!alive) return;
      setDbTopic(row);
      setLoadingTopic(false);
    });
    return () => {
      alive = false;
    };
  }, [slug, seedId]);

  const loadLive = useCallback(async () => {
    if (!topicId) return;
    const [replyRows, flagRow] = await Promise.all([
      supabase
        .from("replies")
        .select(
          "*, author:profiles!replies_author_id_fkey(id, display_name, avatar_url, role)"
        )
        .eq("topic_id", topicId)
        .order("created_at", { ascending: true }),
      supabase.from("topic_flags").select("*").eq("topic_id", topicId).maybeSingle(),
    ]);
    if (replyRows.data) setDbReplies(replyRows.data as Reply[]);
    setFlag((flagRow.data as TopicFlag | null) ?? null);
  }, [topicId]);

  useEffect(() => {
    void loadLive();
  }, [loadLive]);

  useEffect(() => {
    if (!dbTopic) return;
    const key = `viewed:${dbTopic.id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void supabase.rpc("increment_topic_view", { p_topic: dbTopic.id });
  }, [dbTopic]);

  useEffect(() => {
    if (!session || !topicId) {
      setSaved(false);
      return;
    }
    let alive = true;
    supabase
      .from("bookmarks")
      .select("topic_id")
      .eq("user_id", session.user.id)
      .eq("topic_id", topicId)
      .maybeSingle()
      .then(({ data }) => {
        if (alive) setSaved(Boolean(data));
      });
    return () => {
      alive = false;
    };
  }, [session?.user.id, topicId]);

  const visibleReplies = useMemo(
    () => dbReplies.filter((reply) => !reply.hidden || isMod),
    [dbReplies, isMod]
  );

  if (loadingTopic) {
    return (
      <div className="page">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--post" />
        <div className="skeleton skeleton--post" />
      </div>
    );
  }

  if (!seedMatch && !dbTopic) {
    return (
      <div className="emptyPage">
        <Breadcrumbs trail={[{ label: "Home", to: "/" }]} />
        <div className="emptyState">
          <span className="emptyState_icon">
            <Icon name="message" size={28} />
          </span>
          <h1>This discussion isn&apos;t here</h1>
          <p>It may have been deleted, or the link might be incomplete.</p>
          <Link to="/" className="button button--primary">
            Browse all forums
          </Link>
        </div>
      </div>
    );
  }

  const seedTopic = seedMatch?.topic;
  const forum = seedMatch?.forum ?? (dbTopic ? findForum(dbTopic.forum_slug)?.forum : undefined);
  const category =
    seedMatch?.category ??
    (dbTopic ? findCategory(dbTopic.category_slug) : undefined);

  const title = seedTopic?.title ?? dbTopic?.title ?? "Discussion";
  const prefix = seedTopic?.prefix;
  const views = (seedTopic?.views ?? dbTopic?.views ?? 0) + (dbTopic ? 1 : 0);
  const locked = Boolean(flag?.locked) && !isMod;
  const seedPosts: PostView[] = (seedTopic?.posts ?? []).map((post) => ({
    id: `seed-${post.time}-${post.author.name}`,
    name: post.author.name,
    color: post.author.color,
    role: post.author.role === "mod" ? "moderator" : post.author.role,
    time: post.time,
    body: post.body,
    likes: post.likes,
  }));

  const livePosts: PostView[] = visibleReplies.map((reply) => ({
    id: reply.id,
    name: reply.author?.display_name ?? "Member",
    avatarUrl: reply.author?.avatar_url,
    role: reply.author?.role,
    time: new Date(reply.created_at).toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    body: [reply.body],
    likes: 0,
    db: reply,
    mine: session?.user.id === reply.author_id,
  }));

  const posts: PostView[] = seedTopic
    ? [...seedPosts, ...livePosts]
    : [
        {
          id: `db-${dbTopic!.id}`,
          name: dbTopic!.author?.display_name ?? "Member",
          avatarUrl: dbTopic!.author?.avatar_url,
          role: dbTopic!.author?.role,
          time: timeAgo(dbTopic!.created_at),
          body: [dbTopic!.body],
          likes: 0,
        },
        ...livePosts,
      ];

  const replyCount = posts.length - 1;
  const participants = [...new Map(posts.map((post) => [post.name, post])).values()];
  const related = (forum?.topics ?? [])
    .filter((topic) => topic.id !== topicId)
    .slice(0, 3);

  const trail = [
    { label: "Home", to: "/" },
    ...(category ? [{ label: category.name, to: `/category/${category.slug}` }] : []),
    ...(forum ? [{ label: forum.name, to: `/forum/${forum.slug}` }] : []),
    { label: title, to: `/topic/${topicId}` },
  ];

  const postReply = async (event: FormEvent) => {
    event.preventDefault();
    if (!session || !profile) return navigate("/login");
    const body = draft.trim();
    if (!body || !topicId) return;
    setPosting(true);
    setPostError(null);
    const { error } = await supabase.from("replies").insert({
      topic_id: topicId,
      author_id: session.user.id,
      body: body.slice(0, 20000),
    });
    setPosting(false);
    if (error) return setPostError(error.message);
    setDraft("");
    await loadLive();
  };

  const saveEdit = async (id: string) => {
    const { error } = await supabase
      .from("replies")
      .update({ body: editBody })
      .eq("id", id);
    if (!error) {
      setEditingId(null);
      await loadLive();
    }
  };

  const removeReply = async (id: string) => {
    if (!window.confirm("Delete this reply? This can't be undone.")) return;
    const { error } = await supabase.from("replies").delete().eq("id", id);
    if (!error) await loadLive();
  };

  const toggleHidden = async (reply: Reply) => {
    const { error } = await supabase
      .from("replies")
      .update({ hidden: !reply.hidden })
      .eq("id", reply.id);
    if (!error) await loadLive();
  };

  const toggleSave = async () => {
    if (!session) return navigate("/login");
    if (!topicId || saving) return;
    setSaving(true);
    if (saved) {
      await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", session.user.id)
        .eq("topic_id", topicId);
      setSaved(false);
    } else {
      await supabase.from("bookmarks").insert({
        user_id: session.user.id,
        topic_id: topicId,
      });
      setSaved(true);
    }
    setSaving(false);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const quote = (name: string) => {
    if (!session) return navigate("/login");
    setDraft((current) => (current ? current : `${name} — `));
    composer.current?.focus();
  };

  return (
    <div className="page topicPage">
      <Breadcrumbs trail={trail} />

      <header className="topicHeader">
        <div className="topicHeader_tags">
          {prefix && <span className="courseTag">{prefix}</span>}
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
        </div>
        <h1>{title}</h1>
        <div className="topicHeader_meta">
          <span>
            Started by <strong>{posts[0]?.name ?? "Member"}</strong>
          </span>
          <span>{posts[0]?.time}</span>
          <span>
            <Icon name="message" size={15} /> {replyCount} {replyCount === 1 ? "reply" : "replies"}
          </span>
          <span>
            <Icon name="eye" size={15} /> {views.toLocaleString()} views
          </span>
        </div>
        <div className="topicHeader_actions">
          <button
            type="button"
            className={`button button--sm ${saved ? "button--soft" : "button--ghost"}`}
            onClick={toggleSave}
            disabled={saving}
            aria-pressed={saved}
          >
            <Icon name="bookmark" size={16} filled={saved} />
            {saved ? "Saved" : "Save"}
          </button>
          <button type="button" className="button button--ghost button--sm" onClick={share}>
            <Icon name={copied ? "check" : "link"} size={16} />
            {copied ? "Link copied" : "Share"}
          </button>
          {session && !profile?.banned && !topicReported && (
            <ReportControl
              targetType="topic"
              targetId={topicId}
              onFiled={() => setTopicReported(true)}
            />
          )}
        </div>
      </header>

      <div className="topicLayout">
        <div className="postStream">
          {posts.map((post, index) => {
            const number = index + 1;
            const db = post.db;
            return (
              <article
                className={`post${index === 0 ? " post--op" : ""}${
                  db?.hidden ? " post--hidden" : ""
                }`}
                id={`post-${number}`}
                key={post.id}
              >
                <header className="post_head">
                  {post.avatarUrl ? (
                    <img className="avatar avatar--40" src={post.avatarUrl} alt="" />
                  ) : (
                    <Avatar name={post.name} color={post.color ?? "#4f46e5"} size={40} />
                  )}
                  <div className="post_author">
                    <strong>{post.name}</strong>
                    <span className="post_authorMeta">
                      {post.role === "admin" || post.role === "moderator" ? (
                        <RolePill role={post.role} />
                      ) : (
                        <span className="post_authorRole">Member</span>
                      )}
                      <span>{post.time}</span>
                      {db?.hidden && <span className="pill pill--danger">Hidden</span>}
                      {db && db.updated_at !== db.created_at && !db.hidden && (
                        <span>edited</span>
                      )}
                    </span>
                  </div>
                  <a className="post_number" href={`#post-${number}`}>
                    #{number}
                  </a>
                </header>

                <div className="post_body">
                  {editingId === db?.id ? (
                    <div className="replyEdit">
                      <textarea
                        rows={5}
                        value={editBody}
                        onChange={(event) => setEditBody(event.target.value)}
                      />
                      <div className="replyEdit_actions">
                        <button
                          type="button"
                          className="button button--primary button--sm"
                          onClick={() => db && saveEdit(db.id)}
                        >
                          Save changes
                        </button>
                        <button
                          type="button"
                          className="button button--ghost button--sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    post.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)
                  )}
                </div>

                <footer className="post_footer">
                  <span className="post_helpful">
                    <Icon name="heart" size={15} />{" "}
                    {post.likes > 0
                      ? `${post.likes} found this helpful`
                      : number === 1
                        ? "Add your answer below"
                        : "Reply to this answer"}
                  </span>
                  <div className="post_actions">
                    <button type="button" className="postAction" onClick={() => quote(post.name)}>
                      <Icon name="reply" size={15} /> Reply
                    </button>
                    {db && post.mine && (
                      <button
                        type="button"
                        className="postAction"
                        onClick={() => {
                          setEditingId(db.id);
                          setEditBody(db.body);
                        }}
                      >
                        <Icon name="edit" size={15} /> Edit
                      </button>
                    )}
                    {db && (post.mine || isMod) && (
                      <button
                        type="button"
                        className="postAction"
                        onClick={() => removeReply(db.id)}
                      >
                        <Icon name="trash" size={15} /> Delete
                      </button>
                    )}
                    {db && isMod && (
                      <button
                        type="button"
                        className="postAction"
                        onClick={() => toggleHidden(db)}
                      >
                        <Icon name={db.hidden ? "eye" : "lock"} size={15} />
                        {db.hidden ? "Restore" : "Hide"}
                      </button>
                    )}
                    {session && !profile?.banned && db && (
                      <ReportControl
                        targetType="reply"
                        targetId={db.id}
                        onFiled={() => undefined}
                      />
                    )}
                  </div>
                </footer>
              </article>
            );
          })}

          {locked ? (
            <div className="lockedNotice">
              <Icon name="lock" size={20} />
              <div>
                <strong>This thread is locked</strong>
                <p>
                  A moderator closed it to new replies. If you have something
                  important to add, contact the community team.
                </p>
              </div>
              <Link to="/contact" className="button button--ghost button--sm">
                Contact the team
              </Link>
            </div>
          ) : session && profile ? (
            profile.banned ? (
              <div className="lockedNotice">
                <Icon name="alert" size={20} />
                <div>
                  <strong>Your account is suspended</strong>
                  <p>You can read along, but posting is disabled for now.</p>
                </div>
              </div>
            ) : (
              <form className="composer" onSubmit={postReply}>
                <div className="composer_head">
                  {profile.avatar_url ? (
                    <img className="avatar avatar--40" src={profile.avatar_url} alt="" />
                  ) : (
                    <Avatar name={profile.display_name} color="#4f46e5" size={40} />
                  )}
                  <div>
                    <strong>Reply as {profile.display_name}</strong>
                    <span>Keep it useful. Course codes and context help.</span>
                  </div>
                </div>
                <textarea
                  ref={composer}
                  rows={5}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Add a reply, ask a follow-up, or share what worked…"
                  aria-label="Write a reply"
                />
                {postError && <p className="formError">{postError}</p>}
                <div className="composer_footer">
                  <span className="composer_hint">
                    Be kind. No personal attacks, no paywalled links.
                  </span>
                  <button
                    type="submit"
                    className="button button--primary"
                    disabled={posting || draft.trim().length === 0}
                  >
                    <Icon name="send" size={17} />
                    {posting ? "Posting…" : "Post reply"}
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="signinCard">
              <div>
                <strong>Join the conversation</strong>
                <p>Sign in with Google to reply, save threads, and get updates.</p>
              </div>
              <Link to="/login" className="button button--primary">
                Sign in to reply
              </Link>
            </div>
          )}

          <div className="threadFooter">
            <Link to={forum ? `/forum/${forum.slug}` : "/"}>
              <Icon name="arrow-left" size={16} /> Back to {forum?.name ?? "all forums"}
            </Link>
          </div>
        </div>

        <aside className="topicAside">
          <div className="card sideCard">
            <h2 className="asideTitle">Thread details</h2>
            <dl className="detailList">
              <div>
                <dt>Replies</dt>
                <dd>{replyCount}</dd>
              </div>
              <div>
                <dt>Views</dt>
                <dd>{views.toLocaleString()}</dd>
              </div>
              <div>
                <dt>Participants</dt>
                <dd>{participants.length}</dd>
              </div>
              <div>
                <dt>Forum</dt>
                <dd>{forum?.name ?? "Discussion"}</dd>
              </div>
            </dl>
          </div>

          <div className="card sideCard">
            <h2 className="asideTitle">People in this thread</h2>
            <ul className="participantList">
              {participants.slice(0, 6).map((person) => (
                <li key={person.id}>
                  {person.avatarUrl ? (
                    <img className="avatar avatar--32" src={person.avatarUrl} alt="" />
                  ) : (
                    <Avatar name={person.name} color={person.color ?? "#4f46e5"} size={32} />
                  )}
                  <span>{person.name}</span>
                </li>
              ))}
            </ul>
          </div>

          {related.length > 0 && (
            <div className="card sideCard">
              <h2 className="asideTitle">More in {forum?.name}</h2>
              <ul className="relatedList">
                {related.map((topic) => (
                  <li key={topic.id}>
                    <Link to={`/topic/${topic.id}`}>{topic.title}</Link>
                    <span>{topic.lastTime}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="sideCard sideCard--note">
            <Icon name="spark" size={20} />
            <div>
              <strong>Make the next reply count</strong>
              <p>
                Answer the question, add a source, or share what actually helped
                you. Short &ldquo;thanks&rdquo; posts are fine too.
              </p>
              <Link className="textLink" to="/guidelines">
                Community guidelines <Icon name="arrow-right" size={15} />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
