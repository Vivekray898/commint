import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../auth/AuthProvider";
import {
  supabase,
  type MemberRow,
  type ModLogEntry,
  type Report,
  type Role,
} from "../../lib/supabase";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import RolePill from "../../components/RolePill";
import { PanelShell, PanelBox, EmptyRow, StatusBadge } from "./shared";

const ROLES: Role[] = ["user", "moderator", "admin"];

async function logAction(
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  detail?: string
) {
  await supabase.from("mod_log").insert({
    actor_id: actorId,
    action,
    target_type: targetType,
    target_id: targetId,
    detail: detail ?? null,
  });
}

export default function AdminPanel() {
  const { session } = useAuth();
  const actorId = session?.user.id ?? "";

  const [users, setUsers] = useState<MemberRow[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [log, setLog] = useState<ModLogEntry[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const [announcementSaved, setAnnouncementSaved] = useState(false);
  const [userQuery, setUserQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    const [userRows, reportRows, logRows, setting] = await Promise.all([
      supabase.rpc("list_members"),
      supabase
        .from("reports")
        .select("*, reporter:profiles!reports_reporter_id_fkey(id, display_name)")
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("mod_log")
        .select("*, actor:profiles!mod_log_actor_id_fkey(id, display_name, avatar_url)")
        .order("created_at", { ascending: false })
        .limit(30),
      supabase.from("site_settings").select("value").eq("key", "announcement").maybeSingle(),
    ]);
    if (userRows.data) setUsers(userRows.data as MemberRow[]);
    if (reportRows.data) setReports(reportRows.data as Report[]);
    if (logRows.data) setLog(logRows.data as ModLogEntry[]);
    if (setting.data) setAnnouncement((setting.data as { value: string }).value);
  };

  useEffect(() => {
    void load();
  }, []);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const changeRole = async (user: MemberRow, role: Role) => {
    if (user.id === actorId && role !== "admin") {
      return flash("Apna hi admin account demote nahi kar sakte");
    }
    const { error } = await supabase.from("profiles").update({ role }).eq("id", user.id);
    if (error) return flash(error.message);
    await logAction(
      actorId,
      "role_change",
      "profile",
      user.id,
      `${user.display_name}: ${user.role} → ${role}`
    );
    flash(`${user.display_name} ab ${role} hai`);
    await load();
  };

  const toggleBan = async (user: MemberRow) => {
    if (user.id === actorId) return flash("Apna hi account suspend nahi kar sakte");
    const next = !user.banned;
    const { error } = await supabase
      .from("profiles")
      .update({ banned: next })
      .eq("id", user.id);
    if (error) return flash(error.message);
    await logAction(
      actorId,
      next ? "user_ban" : "user_unban",
      "profile",
      user.id,
      user.display_name
    );
    flash(next ? `${user.display_name} suspend ho gaya` : `${user.display_name} wapas aa gaya`);
    await load();
  };

  const saveAnnouncement = async (event: FormEvent) => {
    event.preventDefault();
    const value = announcement.trim();
    if (!value) return flash("Banner text khali nahi ho sakta");
    const { error } = await supabase.from("site_settings").upsert({
      key: "announcement",
      value,
      updated_by: actorId,
      updated_at: new Date().toISOString(),
    });
    if (error) return flash(error.message);
    await logAction(
      actorId,
      "setting_update",
      "site_settings",
      "announcement",
      value.slice(0, 120)
    );
    setAnnouncementSaved(true);
    flash("Banner update ho gaya — dekhne ke liye forum refresh karo");
    window.setTimeout(() => setAnnouncementSaved(false), 2400);
  };

  const filteredUsers = (() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (user) =>
        user.display_name.toLowerCase().includes(q) ||
        (user.email ?? "").toLowerCase().includes(q)
    );
  })();

  const bannedCount = users.filter((user) => user.banned).length;
  const modCount = users.filter((user) => user.role !== "user").length;
  const openReports = reports.filter((report) => report.status === "open").length;

  return (
    <PanelShell
      title="Admin panel"
      subtitle="Roles, suspension, site banner, aur moderation ka poora record — sab yahan."
    >
      {notice && <div className="panelNotice">{notice}</div>}

      <div className="panelStats">
        <div className="card panelStat">
          <Icon name="users" size={18} />
          <strong>{users.length}</strong>
          <span>members</span>
        </div>
        <div className="card panelStat">
          <Icon name="shield" size={18} />
          <strong>{modCount}</strong>
          <span>staff</span>
        </div>
        <div className="card panelStat">
          <Icon name="lock" size={18} />
          <strong>{bannedCount}</strong>
          <span>suspend kiye</span>
        </div>
        <div className="card panelStat">
          <Icon name="flag" size={18} />
          <strong>{openReports}</strong>
          <span>{openReports === 1 ? "khuli report" : "khuli reports"}</span>
        </div>
      </div>

      <PanelBox heading="Site banner" note="Har page ke header ke upar dikhta hai">
        <form className="bannerForm" onSubmit={saveAnnouncement}>
          <label className="field">
            <span className="field_label">Announcement ka text</span>
            <input
              type="text"
              value={announcement}
              maxLength={160}
              onChange={(event) => setAnnouncement(event.target.value)}
              placeholder="Naye ho? Pehle community guidelines padh lo."
            />
          </label>
          <button type="submit" className="button button--primary">
            {announcementSaved ? (
              <>
                <Icon name="check" size={16} /> Save ho gaya
              </>
            ) : (
              "Banner save karo"
            )}
          </button>
        </form>
        {announcement && (
          <div className="bannerPreview">
            <span>Aisa dikhega</span>
            <div>
              <Icon name="spark" size={15} />
              {announcement}
            </div>
          </div>
        )}
      </PanelBox>

      <PanelBox
        heading="Members aur roles"
        note={`${filteredUsers.length} dikh rahe`}
        action={
          <div className="panelSearch">
            <Icon name="search" size={16} />
            <input
              type="search"
              placeholder="Naam ya email se dhundo"
              value={userQuery}
              onChange={(event) => setUserQuery(event.target.value)}
              aria-label="User dhundo"
            />
          </div>
        }
      >
        {filteredUsers.length === 0 ? (
          <EmptyRow text="Is search se koi member nahi mila." />
        ) : (
          <ul className="panelList">
            {filteredUsers.map((user) => (
              <li className="panelRow" key={user.id}>
                <Avatar
                  name={user.display_name}
                  color={user.avatar_url ? "#4f46e5" : "#0f766e"}
                  size={38}
                />
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    {user.display_name}
                    {user.id === actorId && <span className="panelYou">(tu)</span>}
                    <RolePill role={user.role} />
                    {user.banned && <span className="pill pill--danger">Suspend</span>}
                  </span>
                  <div className="panelRow_meta">
                    {user.email} · yahan {new Date(user.created_at).toLocaleDateString()} se
                  </div>
                </div>
                <div className="panelRow_actions">
                  <label className="roleSelect">
                    <span className="srOnly">{user.display_name} ka role</span>
                    <select
                      value={user.role}
                      onChange={(event) => changeRole(user, event.target.value as Role)}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className={`button ${user.banned ? "button--soft" : "button--ghost"} button--sm`}
                    onClick={() => toggleBan(user)}
                  >
                    {user.banned ? "Wapas lao" : "Suspend karo"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PanelBox>

      <PanelBox heading="Reports" note={`last ${reports.length}`}>
        {reports.length === 0 ? (
          <EmptyRow text="Koi report nahi hai." />
        ) : (
          <ul className="panelList">
            {reports.map((report) => (
              <li className="panelRow" key={report.id}>
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    {report.target_type === "topic" ? "Topic" : "Reply"} ki report
                    <StatusBadge status={report.status} />
                  </span>
                  <p className="panelRow_body">{report.reason}</p>
                  <div className="panelRow_meta">
                    {report.reporter?.display_name ?? "pata nahi"} ne bheji ·{" "}
                    {new Date(report.created_at).toLocaleString()}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PanelBox>

      <PanelBox heading="Moderation ka log" note={`pichhle ${log.length} actions`}>
        {log.length === 0 ? (
          <EmptyRow text="Abhi tak koi moderation action nahi hua." />
        ) : (
          <ul className="panelList">
            {log.map((entry) => (
              <li className="panelRow" key={entry.id}>
                <Avatar name={entry.actor?.display_name ?? "?"} color="#4f46e5" size={34} />
                <div className="panelRow_main">
                  <span className="panelRow_title">
                    {entry.actor?.display_name ?? "pata nahi"}
                    <span className="logAction">{entry.action.replace(/_/g, " ")}</span>
                  </span>
                  <div className="panelRow_meta">
                    {entry.target_type}/{entry.target_id}
                    {entry.detail ? ` · ${entry.detail}` : ""} ·{" "}
                    {new Date(entry.created_at).toLocaleString()}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PanelBox>

      <p className="panelFootnote">
        Yahan ka har action moderation log mein jaata hai aur row-level security se
        enforce hota hai. Admin access sirf admin role wale accounts ke paas hai.
      </p>
    </PanelShell>
  );
}
