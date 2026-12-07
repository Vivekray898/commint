import { useEffect, useMemo, useState } from "react";
import Icon from "../../components/Icon";
import { useAuth } from "../../auth/AuthProvider";
import { loadMembers, setMemberRole, type MemberRow } from "../../lib/papers";
import {
  PanelError,
  PanelIntro,
  PanelLoading,
  PanelPage,
} from "./paperUi";

export default function AdminUsers() {
  const { profile } = useAuth();
  const [members, setMembers] = useState<MemberRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    loadMembers()
      .then(setMembers)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Users load nahi hue")
      );
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return members ?? [];
    return (members ?? []).filter((member) =>
      [member.display_name, member.email, member.role]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    );
  }, [members, query]);

  async function changeRole(member: MemberRow, role: "moderator" | "admin") {
    if (member.role === role) return;
    const label = role === "admin" ? "Admin" : "Moderator";
    const ok = window.confirm(
      `${member.display_name} ko ${label} banana hai? Woh staff powers pa jayega.`
    );
    if (!ok) return;
    setBusyId(member.id);
    setError(null);
    try {
      await setMemberRole(member.id, role);
      setMembers((current) =>
        (current ?? []).map((row) =>
          row.id === member.id ? { ...row, role } : row
        )
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Role change nahi hua");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PanelPage
      trail={[
        { label: "Home", to: "/" },
        { label: "Admin", to: "/admin" },
        { label: "Users" },
      ]}
      back="/admin"
    >
      <PanelIntro
        icon="users"
        eyebrow="Admin panel"
        title="Users aur roles"
        lede="Sirf moderator ya admin bana sakte ho. Baaki sab user hi rahenge."
      >
        <label className="panelSearch panelSearch--inline">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Naam ya email dhundo…"
            aria-label="Users search karo"
          />
        </label>
      </PanelIntro>

      {error && <p className="formError">{error}</p>}

      {!members ? (
        <PanelLoading label="Users load ho rahe hain…" />
      ) : visible.length === 0 ? (
        <div className="libEmpty">
          <span className="libEmpty_icon">
            <Icon name="users" size={28} />
          </span>
          <h2>Koi user nahi mila</h2>
          <p>Search clear karke dekho.</p>
        </div>
      ) : (
        <div className="panelList">
          {visible.map((member) => {
            const isSelf = member.id === profile?.id;
            return (
              <article className="panelPaper panelMember" key={member.id}>
                <div className="panelPaper_main">
                  <div className="panelPaper_tags">
                    <span
                      className={`panelStatus ${
                        member.role === "admin"
                          ? "is-approved"
                          : member.role === "moderator"
                            ? "is-pending"
                            : "is-draft"
                      }`}
                    >
                      {member.role}
                    </span>
                    {member.banned && (
                      <span className="libTag libTag--warn">Suspended</span>
                    )}
                    {isSelf && <span className="libTag">Tum ho</span>}
                  </div>
                  <strong>{member.display_name}</strong>
                  <span className="panelPaper_meta">{member.email}</span>
                </div>
                <div className="panelPaperActions">
                  <button
                    type="button"
                    className="button button--ghost button--sm"
                    onClick={() => void changeRole(member, "moderator")}
                    disabled={
                      isSelf || busyId === member.id || member.role === "moderator"
                    }
                  >
                    <Icon name="shield" size={15} />
                    Moderator
                  </button>
                  <button
                    type="button"
                    className="button button--ghost button--sm"
                    onClick={() => void changeRole(member, "admin")}
                    disabled={isSelf || busyId === member.id || member.role === "admin"}
                  >
                    <Icon name="check" size={15} />
                    Admin
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="libHint panelHint">
        <Icon name="lock" size={14} />
        Sirf admin hi roles badal sakta hai. Moderator ke paas yeh page nahi khulta.
      </p>
    </PanelPage>
  );
}
