import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { useAuth } from "../../auth/AuthProvider";
import {
  deletePaperCompletely,
  kindLabel,
  loadAdminStats,
  loadPendingPapers,
  rejectPaper,
  semesterLabel,
  setPaperStatus,
  type AdminPaperRow,
} from "../../lib/papers";
import {
  PanelError,
  PanelIntro,
  PanelLoading,
  PanelPage,
  PanelStat,
} from "./paperUi";

export default function ModeratorPanel() {
  const { profile } = useAuth();
  const [papers, setPapers] = useState<AdminPaperRow[] | null>(null);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<{ pending: number; pendingToday: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([loadPendingPapers(0), loadAdminStats()])
      .then(([page, nextStats]) => {
        if (!alive) return;
        setPapers(page.papers);
        setTotal(page.total);
        setStats(nextStats);
      })
      .catch((cause) => {
        if (!alive) return;
        setError(cause instanceof Error ? cause.message : "Queue load nahi hui");
      });
    return () => {
      alive = false;
    };
  }, []);

  async function loadMore() {
    if (!papers || papers.length >= total || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await loadPendingPapers(papers.length);
      setPapers((current) => [...(current ?? []), ...page.papers]);
      setTotal(page.total);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Queue load nahi hui");
    } finally {
      setLoadingMore(false);
    }
  }

  async function approve(paper: AdminPaperRow) {
    setBusyId(paper.id);
    setError(null);
    try {
      await setPaperStatus(paper.id, "published");
      setPapers((current) => (current ?? []).filter((row) => row.id !== paper.id));
      setTotal((current) => Math.max(0, current - 1));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Approve nahi hua");
    } finally {
      setBusyId(null);
    }
  }

  async function reject(paper: AdminPaperRow) {
    if (!profile?.id) return;
    setBusyId(paper.id);
    setRejectError(null);
    try {
      await rejectPaper(paper, reason, profile.id);
      setPapers((current) => (current ?? []).filter((row) => row.id !== paper.id));
      setTotal((current) => Math.max(0, current - 1));
      setRejectingId(null);
      setReason("");
    } catch (cause) {
      setRejectError(cause instanceof Error ? cause.message : "Reject nahi hua");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(paper: AdminPaperRow) {
    const ok = window.confirm(`"${paper.title}" queue se delete karna hai?`);
    if (!ok) return;
    setBusyId(paper.id);
    setError(null);
    try {
      await deletePaperCompletely(paper);
      setPapers((current) => (current ?? []).filter((row) => row.id !== paper.id));
      setTotal((current) => Math.max(0, current - 1));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Delete nahi hua");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PanelPage
      trail={[{ label: "Home", to: "/" }, { label: "Moderator" }]}
      back="/"
    >
      <PanelIntro
        icon="shield"
        eyebrow={`Moderator · ${profile?.display_name ?? "Moderator"}`}
        title="Pending queue"
        lede="Sirf naye submissions. Check karo, phir Approve ya Reject. Reject pe chhota reason likho."
      >
        <div className="panelStats">
          <PanelStat label="Pending" value={stats?.pending ?? 0} />
          <PanelStat label="Aaj aaye" value={stats?.pendingToday ?? 0} />
        </div>
      </PanelIntro>

      {error && <p className="formError">{error}</p>}

      {!papers ? (
        <PanelLoading label="Queue load ho rahi hai…" />
      ) : papers.length === 0 ? (
        <div className="libEmpty">
          <span className="libEmpty_icon">
            <Icon name="check" size={30} />
          </span>
          <h1>Queue clear hai</h1>
          <p>Abhi koi paper review ke liye nahi aaya. Baad mein dekho.</p>
          <Link to="/pyqs" className="button button--primary">
            Public papers dekho
          </Link>
        </div>
      ) : (
        <>
        <div className="panelList">
          {papers.map((paper) => (
            <article className="panelPaper" key={paper.id}>
              <div className="panelPaper_main">
                <div className="panelPaper_tags">
                  <span className="panelStatus is-pending">Pending</span>
                  <span className="libTag">{kindLabel(paper.kind)}</span>
                  <span className="libTag">
                    {paper.type === "file" ? "PDF" : "Drive"}
                  </span>
                </div>
                <strong>{paper.title}</strong>
                <span className="panelPaper_meta">
                  {paper.course}
                  {paper.year ? ` · ${paper.year}` : ""} ·{" "}
                  {semesterLabel(paper.semester)} · {paper.subject}
                </span>
                <span className="panelPaper_when">
                  Bheja gaya: {new Date(paper.created_at).toLocaleDateString("en-IN")}
                </span>
              </div>

              <div className="panelPaperActions">
                <Link
                  to={`/paper/${paper.id}`}
                  className="button button--ghost button--sm"
                >
                  <Icon name="eye" size={15} />
                  Dekho
                </Link>
                <Link
                  to={`/moderator/${paper.id}/edit`}
                  className="button button--ghost button--sm"
                >
                  <Icon name="edit" size={15} />
                  Edit karo
                </Link>
                <button
                  type="button"
                  className="button button--primary button--sm"
                  onClick={() => void approve(paper)}
                  disabled={busyId === paper.id}
                >
                  <Icon name="check" size={15} />
                  Approve
                </button>
                <button
                  type="button"
                  className="button button--ghost button--sm"
                  onClick={() => {
                    setRejectingId(paper.id);
                    setReason("");
                    setRejectError(null);
                  }}
                  disabled={busyId === paper.id}
                >
                  <Icon name="close" size={15} />
                  Reject
                </button>
                <button
                  type="button"
                  className="button button--ghost button--sm panelDanger"
                  onClick={() => void remove(paper)}
                  disabled={busyId === paper.id}
                >
                  <Icon name="trash" size={15} />
                  Delete
                </button>
              </div>

              {rejectingId === paper.id && (
                <div className="panelReject">
                  <label className="field">
                    <span className="field_label">Reason (Hinglish)</span>
                    <input
                      className="input"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Jaise: Galat link hai"
                      maxLength={240}
                      autoFocus
                    />
                  </label>
                  <div className="panelReject_actions">
                    <button
                      type="button"
                      className="button button--primary button--sm"
                      onClick={() => void reject(paper)}
                      disabled={busyId === paper.id || reason.trim().length < 3}
                    >
                      Reject pakka karo
                    </button>
                    <button
                      type="button"
                      className="button button--ghost button--sm"
                      onClick={() => setRejectingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                  {rejectError && <p className="formError">{rejectError}</p>}
                </div>
              )}
            </article>
          ))}
        </div>
        {papers.length < total && (
          <div className="panelFootLinks">
            <button
              type="button"
              className="button button--ghost"
              onClick={() => void loadMore()}
              disabled={loadingMore}
            >
              {loadingMore ? "Load ho raha hai…" : "Aur pending papers"}
            </button>
          </div>
        )}
        </>
      )}

      <p className="libHint panelHint">
        <Icon name="lock" size={14} />
        Moderator yahan sirf papers check karta hai. Roles aur settings admin ke paas hain.
      </p>
    </PanelPage>
  );
}
