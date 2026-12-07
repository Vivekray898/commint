import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import {
  supabase,
  type MemberRow,
  type Reply,
  type Report,
  type TopicFlag,
} from "../../lib/supabase";
import { categories, findTopic, type Topic } from "../../seed";
import Avatar from "../../components/Avatar";
import { PanelShell, PanelBox, EmptyRow, StatusBadge } from "./shared";

type FlagMap = Record<string, TopicFlag>;

const allTopics: { topic: Topic; forumName: string }[] = categories.flatMap(
  (category) =>
    category.forums.flatMap((forum) =>
      forum.topics.map((topic) => ({ topic, forumName: forum.name }))
    )
);

function topicLabel(topicId: string) {
  return findTopic(topicId)?.topic.title ?? topicId;
}

async function logAction(
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  detail?: string
) {
  await supabase
    .from("mod_log")
    .insert({
      actor_id: actorId,
      action,
      target_type: targetType,
      target_id: targetId,
      detail: detail ?? null,
    })
    .then(() => undefined);
}

export default function ModeratorPanel() {
  const { session, profile } = useAuth();
  const actorId = session?.user.id ?? "";

  const [openCount, setOpenCount] = useState(0);
  const [reports, setReports] = useState<Report[]>([]);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [flags, setFlags] = useState<FlagMap>({});
  const [memberQuery, setMemberQuery] = useState("");
  const [topicQuery, setTopicQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    const [open, recentReports, recentReplies, memberList, flagRows] =
      await Promise.all([
        supabase
          .from("reports")
          .select("id", { count: "exact", head: true })
          .eq("status", "open"),
        supabase
          .from("reports")
          .select("*, reporter:profiles!reports_reporter_id_fkey(id, display_name)")
          .order("created_at", { ascending: false })
          .limit(25),
        supabase
          .from("replies")
          .select(
            "*, author:profiles!replies_author_id_fkey(id, display_name, avatar_url, role)"
          )
          .order("created_at", { ascending: false })
          .limit(25),
        supabase.rpc("list_members"),
        supabase.from("topic_flags").select("*"),
      ]);

    if (typeof open.count === "number") setOpenCount(open.count);
    if (recentReports.data) setReports(recentReports.data as Report[]);
    if (recentReplies.data) setReplies(recentReplies.data as Reply[]);
    if (memberList.data) setMembers(memberList.data as MemberRow[]);
    if (flagRows.data) {
      const map: FlagMap = {};
      for (const row of flagRows.data as TopicFlag[]) map[row.topic_id] = row;
      setFlags(map);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const resolveReport = async (report: Report, status: "resolved" | "dismissed") => {
    const { error } = await supabase
      .from("reports")
      .update({
        status,
        resolved_by: actorId,
        resolved_at: new Date().toISOString(),
      })
      .eq("id", report.id);
    if (error) return flash(error.message);
    await logAction(actorId, `report_${status}`, report.target_type, report.target_id, report.reason);
    flash(status === "resolved" ? "Report solve ho gayi" : "Report skip kar di");
    await load();
  };

  const toggleHidden = async (reply: Reply) => {
    const next = !reply.hidden;
    const { error } = await supabase
      .from("replies")
      .update({ hidden: next })
      .eq("id", reply.id);
    if (error) return flash(error.message);
    await logAction(actorId, next ? "reply_hide" : "reply_unhide", "reply", reply.id);
    flash(next ? "Reply hide ho gaya" : "Reply wapas aa gaya");
    await load();
  };

  const deleteReply = async (reply: Reply) => {
    if (!window.confirm("Pakka delete karna hai? Wapas nahi aayega.")) return;
    const { error } = await supabase.from("replies").delete().eq("id", reply.id);
    if (error) return flash(error.message);
    await logAction(actorId, "reply_delete", "reply", reply.id, reply.body.slice(0, 120));
    flash("Reply delete ho gaya");
    await load();
  };

  const setFlag = async (topicId: string, patch: Partial<TopicFlag>) => {
    const current = flags[topicId];
    const next: TopicFlag = {
      topic_id: topicId,
      pinned: patch.pinned ?? current?.pinned ?? false,
      locked: patch.locked ?? current?.locked ?? false,
      updated_by: actorId,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from("topic_flags").upsert(next);
    if (error) return flash(error.message);
    await logAction(
      actorId,
      patch.pinned !== undefined
        ? patch.pinned
          ? "topic_pin"
          : "topic_unpin"
        : patch.locked
          ? "topic_lock"
          : "topic_unlock",
      "topic",
      topicId
    );
    setFlags((prev) => ({ ...prev, [topicId]: next }));
    flash(
      patch.pinned !== undefined
        ? patch.pinned
          ? "Topic pin ho gaya"
          : "Topic unpin ho gaya"
        : patch.locked
          ? "Topic lock ho gaya"
          : "Topic unlock ho gaya"
    );
  };

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.display_name.toLowerCase().includes(q) ||
        (m.email ?? "").toLowerCase().includes(q)
    );
  }, [members, memberQuery]);

  const filteredTopics = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    const list = q
      ? allTopics.filter(
          (entry) =>
            entry.topic.title.toLowerCase().includes(q) ||
            entry.topic.id.toLowerCase().includes(q) ||
            entry.forumName.toLowerCase().includes(q)
        )
      : allTopics;
    return list.slice(0, 12);
  }, [topicQuery]);

  const visibleReplies = replies;

  return (
    <PanelShell
      title="Moderator panel"
      subtitle="Reports, community replies, topic flags, aur member lookup — sab yahan."
    >
      {notice && <div className="panelNotice">{notice}</div>}

      <PanelBox heading="Queue" note="live count">
        <div className="panelStats">
          <div className="panelStat">
            <strong>{openCount}</strong>
            <span>{openCount === 1 ? "report baaki" : "reports baaki"}</span>
          </div>
          <div className="panelStat">
            <strong>{replies.length}</strong>
            <span>{replies.length === 1 ? "naya reply" : "naye replies"}</span>
          </div>
          <div className="panelStat">
            <strong>{replies.filter((r) => r.hidden).length}</strong>
            <span>hide kiye replies</span>
          </div>
          <div className="panelStat">
            <strong>{members.length}</strong>
            <span>{members.length === 1 ? "member mila" : "members mile"}</span>
          </div>
        </div>
      </PanelBox>

      <PanelBox heading="Reports" note={`last ${reports.length}`}>
        {reports.length === 0 ? (
          <EmptyRow text="Koi report nahi hai — sab clear hai." />
        ) : (
          <ol className="panelList">
            {reports.map((report) => (
              <li className="panelRow" key={report.id}>
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    {report.target_type === "topic" ? (
                      <Link to={`/topic/${report.target_id}`}>
                        {topicLabel(report.target_id)}
                      </Link>
                    ) : (
                      <Link to={`/topic/${report.target_id}`}>
                        {topicLabel(report.target_id)} pe reply
                      </Link>
                    )}
                  </span>
                  <p className="panelRow_body">“{report.reason}”</p>
                  <div className="panelRow_meta">
                    {report.reporter?.display_name ?? "pata nahi"} ne bheji ·{" "}
                    {new Date(report.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="panelRow_actions">
                  <StatusBadge status={report.status} />
                  {report.status === "open" && (
                    <>
                      <button
                        type="button"
                        className="button button--primary button--sm"
                        onClick={() => resolveReport(report, "resolved")}
                      >
                        Solve karo
                      </button>
                      <button
                        type="button"
                        className="button button--ghost button--sm"
                        onClick={() => resolveReport(report, "dismissed")}
                      >
                        Skip karo
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </PanelBox>

      <PanelBox heading="Replies" note="hide, wapas lao, delete">
        {visibleReplies.length === 0 ? (
          <EmptyRow text="Abhi tak koi community reply nahi hai." />
        ) : (
          <ol className="panelList">
            {visibleReplies.map((reply) => (
              <li
                className={`panelRow${reply.hidden ? " panelRow--hidden" : ""}`}
                key={reply.id}
              >
                <Avatar
                  name={reply.author?.display_name ?? "?"}
                  color={reply.author?.avatar_url ? "#6a329f" : "#62c4aa"}
                  size={34}
                />
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    <Link to={`/topic/${reply.topic_id}`}>
                      {topicLabel(reply.topic_id)}
                    </Link>
                    {reply.hidden && <span className="pill pill--warn">hide hai</span>}
                  </span>
                  <p className="panelRow_body">{reply.body}</p>
                  <div className="panelRow_meta">
                    {reply.author?.display_name ?? "pata nahi"} ·{" "}
                    {new Date(reply.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="panelRow_actions">
                  <button
                    type="button"
                    className="postAction"
                    onClick={() => toggleHidden(reply)}
                  >
                    {reply.hidden ? "Wapas dikhao" : "Hide karo"}
                  </button>
                  <button
                    type="button"
                    className="postAction postAction--danger"
                    onClick={() => deleteReply(reply)}
                  >
                    Delete karo
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </PanelBox>

      <PanelBox heading="Topics" note="pin / lock — 12 dikh rahe">
        <input
          type="search"
          className="panelSearch"
          placeholder="Title, id ya forum se topic dhundo…"
          value={topicQuery}
          onChange={(e) => setTopicQuery(e.target.value)}
          aria-label="Topic dhundo"
        />
        <ol className="panelList">
          {filteredTopics.map(({ topic, forumName }) => {
            const flag = flags[topic.id];
            return (
              <li className="panelRow" key={topic.id}>
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    <Link to={`/topic/${topic.id}`}>{topic.title}</Link>
                    {flag?.pinned && (
                      <span className="pill pill--pin">
                        pin kiya
                      </span>
                    )}
                    {flag?.locked && (
                      <span className="pill pill--danger">lock kiya</span>
                    )}
                  </span>
                  <div className="panelRow_meta">{forumName}</div>
                </div>
                <div className="panelRow_actions">
                  <button
                    type="button"
                    className={`button ${flag?.pinned ? "button--primary" : "button--ghost"} button--sm`}
                    onClick={() => setFlag(topic.id, { pinned: !flag?.pinned })}
                  >
                    {flag?.pinned ? "Unpin karo" : "Pin karo"}
                  </button>
                  <button
                    type="button"
                    className={`button ${flag?.locked ? "button--primary" : "button--ghost"} button--sm`}
                    onClick={() => setFlag(topic.id, { locked: !flag?.locked })}
                  >
                    {flag?.locked ? "Unlock karo" : "Lock karo"}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </PanelBox>

      <PanelBox heading="Members" note={`${filteredMembers.length} dikh rahe`}>
        <input
          type="search"
          className="panelSearch"
          placeholder="Naam ya email se member dhundo…"
          value={memberQuery}
          onChange={(e) => setMemberQuery(e.target.value)}
          aria-label="Member dhundo"
        />
        <ol className="panelList">
          {filteredMembers.length === 0 ? (
            <EmptyRow text="Koi member match nahi hua." />
          ) : (
            filteredMembers.map((member) => (
              <li className="panelRow" key={member.id}>
                <Avatar
                  name={member.display_name}
                  color={member.avatar_url ? "#6a329f" : "#62c4aa"}
                  size={34}
                />
                <div className="panelRow_main">
                  <span className="panelRow_title">{member.display_name}</span>
                  <div className="panelRow_meta">
                    {member.email} · {new Date(member.created_at).toLocaleDateString()} se yahan
                  </div>
                </div>
                <div className="panelRow_actions">
                  <span className="pill pill--role">
                    {member.role}
                  </span>
                  {member.banned && <span className="pill pill--danger">ban hai</span>}
                </div>
              </li>
            ))
          )}
        </ol>
      </PanelBox>

      <p className="panelFootnote" style={{ fontSize: 12, marginTop: 4 }}>
        {profile?.display_name} ke roop mein logged in — har action moderation log mein
        jaata hai aur row-level security se enforce hota hai.
      </p>
    </PanelShell>
  );
}
