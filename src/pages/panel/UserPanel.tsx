import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import {
  supabase,
  type Bookmark,
  type Reply,
  type Report,
} from "../../lib/supabase";
import { findTopic } from "../../seed";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import { PanelShell, PanelBox, EmptyRow, RoleBadge, StatusBadge } from "./shared";

type SavedTopic = { id: string; title: string; when: string };

export default function UserPanel() {
  const { session, profile, signOut, updateProfile } = useAuth();
  const [nameDraft, setNameDraft] = useState("");
  const [bioDraft, setBioDraft] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [savedTopics, setSavedTopics] = useState<SavedTopic[]>([]);
  const [editingReply, setEditingReply] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");

  useEffect(() => {
    if (profile) {
      setNameDraft(profile.display_name);
      setBioDraft(profile.bio ?? "");
    }
  }, [profile?.display_name, profile?.bio]);

  const loadActivity = async () => {
    if (!session) return;
    const [mine, filed, marks] = await Promise.all([
      supabase
        .from("replies")
        .select("*")
        .eq("author_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("reports")
        .select("*")
        .eq("reporter_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("bookmarks")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (mine.data) setReplies(mine.data as Reply[]);
    if (filed.data) setReports(filed.data as Report[]);

    const marksData = (marks.data ?? []) as Bookmark[];
    setBookmarks(marksData);

    const dbIds = marksData
      .map((mark) => mark.topic_id)
      .filter((id) => /^[0-9a-f-]{36}$/i.test(id));
    let dbTopics: { id: string; title: string; created_at: string }[] = [];
    if (dbIds.length > 0) {
      const { data } = await supabase
        .from("topics")
        .select("id, title, created_at")
        .in("id", dbIds);
      dbTopics = (data ?? []) as typeof dbTopics;
    }

    setSavedTopics(
      marksData.map((mark) => {
        const live = dbTopics.find((topic) => topic.id === mark.topic_id);
        if (live) {
          return {
            id: live.id,
            title: live.title,
            when: new Date(mark.created_at).toLocaleDateString(undefined, {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
          };
        }
        return {
          id: mark.topic_id,
          title: findTopic(mark.topic_id)?.topic.title ?? "Saved discussion",
          when: new Date(mark.created_at).toLocaleDateString(undefined, {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
        };
      })
    );
  };

  useEffect(() => {
    void loadActivity();
  }, [session?.user.id]);

  if (!profile) return null;

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setSavingProfile(true);
    const failure = await updateProfile({
      display_name: nameDraft,
      bio: bioDraft,
    });
    setProfileMsg(failure ?? "Saved");
    setSavingProfile(false);
  };

  const deleteReply = async (id: string) => {
    if (!window.confirm("Delete this reply? This can't be undone.")) return;
    const { error } = await supabase.from("replies").delete().eq("id", id);
    if (!error) setReplies((prev) => prev.filter((reply) => reply.id !== id));
  };

  const saveReplyEdit = async (id: string) => {
    const { error } = await supabase
      .from("replies")
      .update({ body: editBody })
      .eq("id", id);
    if (!error) {
      setEditingReply(null);
      await loadActivity();
    }
  };

  const removeBookmark = async (topicId: string) => {
    if (!session) return;
    await supabase
      .from("bookmarks")
      .delete()
      .eq("user_id", session.user.id)
      .eq("topic_id", topicId);
    setSavedTopics((prev) => prev.filter((item) => item.id !== topicId));
  };

  return (
    <PanelShell title="Your space" subtitle="Profile, saved threads, and your recent activity.">
      {profile.banned && (
        <div className="panelNotice" role="alert">
          <Icon name="alert" size={18} />
          <span>
            Your account is suspended. You can still browse and manage your
            profile, but posting and reporting are disabled.
          </span>
        </div>
      )}

      <div className="panelStats">
        <div className="card panelStat">
          <Icon name="reply" size={18} />
          <strong>{replies.length}</strong>
          <span>{replies.length === 1 ? "reply" : "replies"}</span>
        </div>
        <div className="card panelStat">
          <Icon name="bookmark" size={18} />
          <strong>{bookmarks.length}</strong>
          <span>{bookmarks.length === 1 ? "saved thread" : "saved threads"}</span>
        </div>
        <div className="card panelStat">
          <Icon name="flag" size={18} />
          <strong>{reports.length}</strong>
          <span>{reports.length === 1 ? "report filed" : "reports filed"}</span>
        </div>
      </div>

      <PanelBox id="profile" heading="Profile" note="Visible to other members">
        <div className="profileRow">
          {profile.avatar_url ? (
            <img className="avatar avatar--72" src={profile.avatar_url} alt="" />
          ) : (
            <Avatar name={profile.display_name} color="#4f46e5" size={72} />
          )}
          <div className="profileMeta">
            <div className="profileName">
              <h3>{profile.display_name}</h3>
              <RoleBadge role={profile.role} />
              {profile.banned && <span className="pill pill--danger">Suspended</span>}
            </div>
            <span className="profileEmail">{session?.user.email}</span>
            <span className="profileSince">
              Member since{" "}
              {new Date(profile.created_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
              })}
            </span>
            {profile.bio && <p className="profileBio">{profile.bio}</p>}
          </div>
        </div>

        <form className="profileForm" onSubmit={saveProfile}>
          <div className="composeRow">
            <label className="field">
              <span className="field_label">Display name</span>
              <input
                type="text"
                value={nameDraft}
                maxLength={40}
                onChange={(event) => {
                  setNameDraft(event.target.value);
                  setProfileMsg(null);
                }}
              />
            </label>
            <label className="field">
              <span className="field_label">
                Bio <span className="field_count">{bioDraft.length}/240</span>
              </span>
              <input
                type="text"
                value={bioDraft}
                maxLength={240}
                placeholder="Course, year, or what you're studying"
                onChange={(event) => {
                  setBioDraft(event.target.value);
                  setProfileMsg(null);
                }}
              />
            </label>
          </div>
          <div className="profileForm_actions">
            <button type="submit" className="button button--primary button--sm" disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Save changes"}
            </button>
            {profileMsg && (
              <span className={profileMsg === "Saved" ? "formSuccess" : "formError"}>
                {profileMsg}
              </span>
            )}
            <button type="button" className="button button--ghost button--sm" onClick={signOut}>
              <Icon name="logout" size={16} /> Sign out
            </button>
          </div>
        </form>
      </PanelBox>

      <PanelBox
        id="saved"
        heading="Saved discussions"
        note={`${bookmarks.length} saved`}
        action={
          <Link to="/" className="textLink">
            Find more <Icon name="arrow-right" size={15} />
          </Link>
        }
      >
        {savedTopics.length === 0 ? (
          <EmptyRow text="You haven't saved any discussions yet. Use Save on a thread to keep it here." />
        ) : (
          <ul className="savedList">
            {savedTopics.map((item) => (
              <li key={item.id}>
                <Link to={`/topic/${item.id}`} className="savedTitle">
                  <Icon name="bookmark" size={16} filled />
                  {item.title}
                </Link>
                <span className="savedWhen">{item.when}</span>
                <button
                  type="button"
                  className="postAction"
                  onClick={() => removeBookmark(item.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </PanelBox>

      <PanelBox
        id="replies"
        heading="My replies"
        note={`${replies.length} shown`}
      >
        {replies.length === 0 ? (
          <EmptyRow text="You haven't replied to anything yet. Find a thread and add what you know." />
        ) : (
          <ol className="panelList">
            {replies.map((reply) => (
              <li className="panelRow" key={reply.id}>
                <div className="panelRow_main">
                  <Link className="panelRow_title" to={`/topic/${reply.topic_id}`}>
                    {findTopic(reply.topic_id)?.topic.title ?? "Discussion"}
                  </Link>
                  {editingReply === reply.id ? (
                    <div className="replyEdit">
                      <textarea
                        value={editBody}
                        rows={3}
                        onChange={(event) => setEditBody(event.target.value)}
                      />
                      <div className="replyEdit_actions">
                        <button
                          type="button"
                          className="button button--primary button--sm"
                          onClick={() => saveReplyEdit(reply.id)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="button button--ghost button--sm"
                          onClick={() => setEditingReply(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="panelRow_body">{reply.body}</p>
                  )}
                  <div className="panelRow_meta">
                    {new Date(reply.created_at).toLocaleString()}
                    {reply.hidden && <span className="pill pill--danger">Hidden by moderation</span>}
                  </div>
                </div>
                {editingReply !== reply.id && !profile.banned && (
                  <div className="panelRow_actions">
                    <button
                      type="button"
                      className="postAction"
                      onClick={() => {
                        setEditingReply(reply.id);
                        setEditBody(reply.body);
                      }}
                    >
                      <Icon name="edit" size={15} /> Edit
                    </button>
                    <button
                      type="button"
                      className="postAction postAction--danger"
                      onClick={() => deleteReply(reply.id)}
                    >
                      <Icon name="trash" size={15} /> Delete
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </PanelBox>

      <PanelBox id="reports" heading="My reports" note={`${reports.length} filed`}>
        {reports.length === 0 ? (
          <EmptyRow text="You haven't reported anything. Use Report on a post if something breaks the guidelines." />
        ) : (
          <ol className="panelList">
            {reports.map((report) => (
              <li className="panelRow" key={report.id}>
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    {report.target_type === "topic" ? "Topic" : "Reply"} report
                  </span>
                  <p className="panelRow_body">{report.reason}</p>
                  <div className="panelRow_meta">
                    {new Date(report.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="panelRow_actions">
                  <StatusBadge status={report.status} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </PanelBox>
    </PanelShell>
  );
}
