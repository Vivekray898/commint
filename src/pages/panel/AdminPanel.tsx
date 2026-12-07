import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { useAuth } from "../../auth/AuthProvider";
import { loadAllPapers, type Paper } from "../../lib/papers";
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
  const [papers, setPapers] = useState<Paper[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAllPapers()
      .then(setPapers)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Papers load nahi hue")
      );
  }, []);

  const pending = papers?.filter((paper) => paper.status === "pending").length ?? 0;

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
          <PanelStat label="Total papers" value={papers?.length ?? 0} />
          <PanelStat label="Pending" value={pending} />
          <PanelStat
            label="Published"
            value={
              papers?.filter((paper) => paper.status === "published").length ?? 0
            }
          />
        </div>
      </PanelIntro>

      {error ? (
        <PanelError message={error} />
      ) : !papers ? (
        <PanelLoading label="Admin data load ho raha hai…" />
      ) : (
        <div className="libGrid libGrid--courses panelHub">
          <PanelCard
            to="/admin/papers"
            icon="book"
            title="Papers dekho aur edit karo"
            meta={`${papers.length} papers · ${pending} pending`}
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
