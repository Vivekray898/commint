import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { useAuth } from "../../auth/AuthProvider";
import { loadAdminStats } from "../../lib/papers";
import {
  PanelCard,
  PanelError,
  PanelIntro,
  PanelLoading,
  PanelPage,
  PanelStat,
} from "./paperUi";

export default function AdminPanel() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<{
    total: number;
    pending: number;
    published: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAdminStats()
      .then(setStats)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Stats load nahi hue")
      );
  }, []);

  return (
    <PanelPage
      trail={[{ label: "Home", to: "/" }, { label: "Admin" }]}
      back="/"
    >
      <PanelIntro
        icon="shield"
        eyebrow={`Admin · ${profile?.display_name ?? "Admin"}`}
        title="Admin panel"
        lede="Papers, users aur options — sab yahin se. Koi dashboard nahi."
      >
        <div className="panelStats">
          <PanelStat label="Total papers" value={stats?.total ?? 0} />
          <PanelStat label="Pending" value={stats?.pending ?? 0} />
          <PanelStat label="Published" value={stats?.published ?? 0} />
        </div>
      </PanelIntro>

      {error ? (
        <PanelError message={error} />
      ) : !stats ? (
        <PanelLoading label="Admin data load ho raha hai…" />
      ) : (
        <div className="libGrid libGrid--courses panelHub">
          <PanelCard
            to="/admin/papers"
            icon="book"
            title="Papers dekho aur edit karo"
            meta={`${stats.total} papers · ${stats.pending} pending`}
            cta="Papers kholo"
          />
          <PanelCard
            to="/admin/new"
            icon="plus"
            title="Naya paper add karo"
            meta="PDF upload ya Drive link"
            cta="Add karo"
          />
          <PanelCard
            to="/admin/users"
            icon="users"
            title="Users aur roles"
            meta="Moderator ya admin banao"
            cta="Users kholo"
          />
          <PanelCard
            to="/admin/options"
            icon="settings"
            title="Course, year, sem, subject"
            meta="Library ke options add karo"
            cta="Options kholo"
          />
        </div>
      )}

      <p className="libHint panelHint">
        <Icon name="lock" size={14} />
        Yeh page sirf admin ke liye hai. Baaki sab block hain.
      </p>
      <div className="panelFootLinks">
        <Link to="/" className="button button--ghost">
          <Icon name="home" size={16} />
          Home jao
        </Link>
      </div>
    </PanelPage>
  );
}
