import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import { loadPaper, type Paper } from "../../lib/papers";
import {
  PanelError,
  PanelIntro,
  PanelLoading,
  PanelPage,
  PaperForm,
} from "./paperUi";

export default function ModeratorPaperEdit() {
  const { paperId } = useParams<{ paperId: string }>();
  const [paper, setPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadPaper(paperId ?? "")
      .then((row) => {
        if (!alive) return;
        setPaper(row);
        setLoading(false);
      })
      .catch((cause) => {
        if (!alive) return;
        setError(cause instanceof Error ? cause.message : "Paper load nahi hua");
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [paperId]);

  return (
    <PanelPage
      trail={[
        { label: "Home", to: "/" },
        { label: "Moderator", to: "/moderator" },
        { label: "Edit" },
      ]}
      back="/moderator"
    >
      {error ? (
        <PanelError message={error} />
      ) : loading ? (
        <PanelLoading label="Paper load ho raha hai…" />
      ) : !paper ? (
        <div className="libEmpty">
          <span className="libEmpty_icon">
            <Icon name="compass" size={30} />
          </span>
          <h1>Yeh paper nahi mila</h1>
          <p>Ho sakta hai delete ho gaya ho.</p>
          <Link to="/moderator" className="button button--primary">
            Queue kholo
          </Link>
        </div>
      ) : (
        <>
          <PanelIntro
            icon="edit"
            eyebrow="Moderator panel"
            title="Paper edit karo"
            lede="Details theek karo ya status badlo. Save karte hi public page update hoga."
          />
          <PaperForm role="moderator" paper={paper} />
        </>
      )}
    </PanelPage>
  );
}
