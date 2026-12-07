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
          title: findTopic(mark.topic_id)?.topic.title ?? "Save kiya thread",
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
    setProfileMsg(failure ?? "Save ho gaya");
    setSavingProfile(false);
  };

  const deleteReply = async (id: string) => {
    if (!window.confirm("Pakka delete karna hai? Wapas nahi aayega.")) return;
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
    <PanelShell title="Mera space" subtitle="Profile, saved threads, aur teri recent activity.">
      {profile.banned && (
        <div className="panelNotice" role="alert">
          <Icon name="alert" size={18} />
          <span>
            Tumhara account suspend hai. Browse aur profile manage kar sakte ho,
            par posting aur reporting band hai.
          </span>
        </div>
      )}

      <div className="panelStats">
        <div className="card panelStat">
          <Icon name="reply" size={18} />
          <strong>{replies.length}</strong>
          <span>{replies.length === 1 ? "reply diya" : "replies diye"}</span>
        </div>
        <div className="card panelStat">
          <Icon name="bookmark" size={18} />
          <strong>{bookmarks.length}</strong>
          <span>{bookmarks.length === 1 ? "thread save kiya" : "threads save kiye"}</span>
        </div>
        <div className="card panelStat">
          <Icon name="flag" size={18} />
          <strong>{reports.length}</strong>
          <span>{reports.length === 1 ? "report kiya" : "reports kiye"}</span>
        </div>
      </div>

      <PanelBox id="profile" heading="Tera profile" note="Baaki members ko dikhta hai">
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
              {profile.banned && <span className="pill pill--danger">Suspend</span>}
            </div>
            <span className="profileEmail">{session?.user.email}</span>
            <span className="profileSince">
              Member hai{" "}
              {new Date(profile.created_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
              })}{" "}
              se
            </span>
            {profile.bio && <p className="profileBio">{profile.bio}</p>}
          </div>
        </div>

        <form className="profileForm" onSubmit={saveProfile}>
          <div className="composeRow">
            <label className="field">
              <span className="field_label">Naam</span>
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
                placeholder="Course, year, ya kya padh rahe ho"
                onChange={(event) => {
                  setBioDraft(event.target.value);
                  setProfileMsg(null);
                }}
              />
            </label>
          </div>
          <div className="profileForm_actions">
            <button type="submit" className="button button--primary button--sm" disabled={savingProfile}>
              {savingProfile ? "Save ho raha…" : "Save karo"}
            </button>
            {profileMsg && (
              <span className={profileMsg === "Save ho gaya" ? "formSuccess" : "formError"}>
                {profileMsg}
              </span>
            )}
            <button type="button" className="button button--ghost button--sm" onClick={signOut}>
              <Icon name="logout" size={16} /> Sign out karo
            </button>
          </div>
        </form>
      </PanelBox>

      <PanelBox
        id="saved"
        heading="Save kiye threads"
        note={`${bookmarks.length} save kiye`}
        action={
          <Link to="/" className="textLink">
            Aur dhundo <Icon name="arrow-right" size={15} />
          </Link>
        }
      >
        {savedTopics.length === 0 ? (
          <EmptyRow text="Abhi tak koi discussion save nahi ki. Kisi thread pe Save dabao, yahan aa jayega." />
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
                  Hata do
                </button>
              </li>
            ))}
          </ul>
        )}
      </PanelBox>

      <PanelBox
        id="replies"
        heading="Mere replies"
        note={`${replies.length} dikh rahe`}
      >
        {replies.length === 0 ? (
          <EmptyRow text="Abhi tak kisi pe reply nahi kiya. Koi thread dhundo aur apna gyaan chhodo." />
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
                          Save karo
                        </button>
                        <button
                          type="button"
                          className="button button--ghost button--sm"
                          onClick={() => setEditingReply(null)}
                        >
                          Rehne do
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="panelRow_body">{reply.body}</p>
                  )}
                  <div className="panelRow_meta">
                    {new Date(reply.created_at).toLocaleString()}
                    {reply.hidden && <span className="pill pill--danger">Moderation ne hide kiya</span>}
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
                      <Icon name="edit" size={15} /> Edit karo
                    </button>
                    <button
                      type="button"
                      className="postAction postAction--danger"
                      onClick={() => deleteReply(reply.id)}
                    >
                      <Icon name="trash" size={15} /> Delete karo
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </PanelBox>

      <PanelBox id="reports" heading="Meri reports" note={`${reports.length} bheji`}>
        {reports.length === 0 ? (
          <EmptyRow text="Abhi tak kuch report nahi kiya. Guidelines tode toh post pe Report dabao." />
        ) : (
          <ol className="panelList">
            {reports.map((report) => (
              <li className="panelRow" key={report.id}>
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    {report.target_type === "topic" ? "Topic" : "Reply"} ki report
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
