import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import Breadcrumbs from "../../components/Breadcrumbs";
import Avatar from "../../components/Avatar";
import Icon from "../../components/Icon";
import RolePill from "../../components/RolePill";
import { useAuth } from "../../auth/AuthProvider";
import { ROLE_RANK, type Role } from "../../lib/supabase";

const ROLE_ABILITIES: Record<Role, string> = {
  user: "Padho, reply karo, threads save karo, aur apni posts manage karo.",
  moderator: "Member ke sab kuch, plus reports, pin, lock, aur member search.",
  admin: "Moderator ke poore tools, plus roles, suspension, banner, aur audit log.",
};

export function RoleBadge({ role }: { role: Role }) {
  return <RolePill role={role} />;
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "open" ? "warn" : status === "resolved" ? "ok" : status === "dismissed" ? "muted" : "info";
  const label =
    status === "open"
      ? "baaki hai"
      : status === "resolved"
        ? "solve ho gaya"
        : status === "dismissed"
          ? "skip kiya"
          : status;
  return <span className={`pill pill--${tone}`}>{label}</span>;
}

export function EmptyRow({ text }: { text: string }) {
  return (
    <div className="panelEmpty">
      <Icon name="spark" size={20} />
      <p>{text}</p>
    </div>
  );
}

export function PanelBox({
  id,
  heading,
  note,
  action,
  children,
}: {
  id?: string;
  heading: string;
  note?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card panelBox" id={id}>
      <header className="panelBox_head">
        <div>
          <h2>{heading}</h2>
          {note && <span className="panelBox_note">{note}</span>}
        </div>
        {action}
      </header>
      <div className="panelBox_body">{children}</div>
    </section>
  );
}

/** Profile summary + persistent sidebar, shared by the user, moderator and admin panels. */
export function PanelShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const isMod = ROLE_RANK[profile?.role ?? "user"] >= ROLE_RANK.moderator;
  const isAdmin = profile?.role === "admin";

  return (
    <div className="page panelPage">
      <Breadcrumbs
        trail={[
          { label: "Home", to: "/" },
          { label: "Mera space", to: "/panel" },
          { label: title, to: pathname },
        ]}
      />

      <header className="panelHero card">
        <div className="panelHero_identity">
          {profile?.avatar_url ? (
            <img className="avatar avatar--72" src={profile.avatar_url} alt="" />
          ) : (
            <Avatar name={profile?.display_name ?? "Member"} color="#4f46e5" size={72} />
          )}
          <div>
            <div className="panelHero_name">
              <h1>{profile?.display_name ?? title}</h1>
              {profile && <RolePill role={profile.role} />}
            </div>
            <p>{subtitle}</p>
            {profile && (
              <span className="panelHero_meta">
                <span>{ROLE_ABILITIES[profile.role]}</span>
              </span>
            )}
          </div>
        </div>
        <div className="panelHero_actions">
          <Link to="/new" className="button button--primary button--sm">
            <Icon name="plus" size={16} /> Nayi discussion
          </Link>
          <Link to="/" className="button button--ghost button--sm">
            <Icon name="home" size={16} /> Forum
          </Link>
        </div>
      </header>

      <div className="panelLayout">
        <aside className="panelNav">
          <span className="panelNav_label">Mera space</span>
          <Link to="/panel" className={pathname === "/panel" ? "is-active" : ""}>
            <Icon name="user" size={17} /> Ek nazar
          </Link>
          <Link to="/panel#saved">
            <Icon name="bookmark" size={17} /> Save kiye
          </Link>
          <Link to="/panel#replies">
            <Icon name="reply" size={17} /> Mere replies
          </Link>
          <Link to="/panel#reports">
            <Icon name="flag" size={17} /> Meri reports
          </Link>

          {isMod && (
            <>
              <span className="panelNav_label">Moderation</span>
              <Link
                to="/panel/moderator"
                className={pathname === "/panel/moderator" ? "is-active" : ""}
              >
                <Icon name="shield" size={17} /> Moderation ki queue
              </Link>
            </>
          )}
          {isAdmin && (
            <Link
              to="/panel/admin"
              className={pathname === "/panel/admin" ? "is-active" : ""}
            >
              <Icon name="settings" size={17} /> Admin panel
            </Link>
          )}

          <div className="panelNav_footer">
            <Link to="/guidelines">
              <Icon name="book" size={16} /> Guidelines
            </Link>
            <Link to="/contact">
              <Icon name="mail" size={16} /> Help chahiye
            </Link>
          </div>
        </aside>

        <div className="panelContent">{children}</div>
      </div>
    </div>
  );
}
