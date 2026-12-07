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

export default function AdminPaperEdit() {
  const { paperId } = useParams<{ paperId: string }>();
  const [paper, setPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(Boolean(paperId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paperId) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    loadPaper(paperId)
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
        { label: "Admin", to: "/admin" },
        { label: "Papers", to: "/admin/papers" },
        { label: paperId ? "Edit" : "Naya paper" },
      ]}
      back="/admin/papers"
    >
      {error ? (
        <PanelError message={error} />
      ) : loading ? (
        <PanelLoading label="Paper load ho raha hai…" />
      ) : paperId && !paper ? (
        <div className="libEmpty">
          <span className="libEmpty_icon">
            <Icon name="compass" size={30} />
          </span>
          <h1>Yeh paper nahi mila</h1>
          <p>Ho sakta hai delete ho gaya ho.</p>
          <Link to="/admin/papers" className="button button--primary">
            Papers kholo
          </Link>
        </div>
      ) : (
        <>
          <PanelIntro
            icon={paperId ? "edit" : "plus"}
            eyebrow="Admin panel"
            title={paperId ? "Paper edit karo" : "Naya paper add karo"}
            lede={
              paperId
                ? "Kuch bhi badlo. Save karte hi public page update ho jayega."
                : "Form bharo. Save karte hi paper turant public pe aa jayega."
            }
          />
          <PaperForm role="admin" paper={paper ?? undefined} />
        </>
      )}
    </PanelPage>
  );
}
