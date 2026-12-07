import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import {
  deletePaperCompletely,
  kindLabel,
  loadAllPapers,
  semesterLabel,
  setPaperStatus,
  type Paper,
} from "../../lib/papers";
import {
  PanelError,
  PanelIntro,
  PanelLoading,
  PanelPage,
  StatusPill,
} from "./paperUi";

export default function AdminPapers() {
  const [papers, setPapers] = useState<Paper[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("all");
  const [year, setYear] = useState<number | "all">("all");
  const [semester, setSemester] = useState<number | "all">("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    loadAllPapers()
      .then(setPapers)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Papers load nahi hue")
      );
  }, []);

  const courses = useMemo(
    () => [...new Set((papers ?? []).map((paper) => paper.course))].sort(),
    [papers]
  );
  const years = useMemo(
    () =>
      [...new Set((papers ?? []).map((paper) => paper.year).filter((value): value is number => value !== null))].sort(
        (a, b) => a - b
      ),
    [papers]
  );
  const semesters = useMemo(
    () =>
      [...new Set((papers ?? []).map((paper) => paper.semester))].sort(
        (a, b) => a - b
      ),
    [papers]
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (papers ?? []).filter((paper) => {
      if (course !== "all" && paper.course !== course) return false;
      if (year !== "all" && paper.year !== year) return false;
      if (semester !== "all" && paper.semester !== semester) return false;
      if (!needle) return true;
      return [paper.title, paper.subject, paper.course, paper.year ?? "syllabus"]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [papers, query, course, year, semester]);

  async function togglePublish(paper: Paper) {
    setBusyId(paper.id);
    setError(null);
    try {
      const status = paper.status === "published" ? "draft" : "published";
      await setPaperStatus(paper.id, status);
      setPapers((current) =>
        (current ?? []).map((row) =>
          row.id === paper.id ? { ...row, status } : row
        )
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Status change nahi hua");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(paper: Paper) {
    const ok = window.confirm(
      `"${paper.title}" delete karna hai? PDF bhi storage se hat jayegi.`
    );
    if (!ok) return;
    setBusyId(paper.id);
    setError(null);
    try {
      await deletePaperCompletely(paper);
      setPapers((current) => (current ?? []).filter((row) => row.id !== paper.id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Delete nahi hua");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PanelPage
      trail={[
        { label: "Home", to: "/" },
        { label: "Admin", to: "/admin" },
        { label: "Papers" },
      ]}
      back="/admin"
    >
      <PanelIntro
        icon="book"
        eyebrow="Admin panel"
        title="Saare papers"
        lede="Search karo ya Course / Year / Semester se filter. Har paper yahin se edit hoga."
      >
        <div className="panelQuickActions">
          <Link to="/admin/new" className="button button--primary">
            <Icon name="plus" size={17} />
            Naya paper add karo
          </Link>
          <Link to="/admin/users" className="button button--ghost">
            <Icon name="users" size={17} />
            Users
          </Link>
        </div>
      </PanelIntro>

      <div className="panelFilters">
        <label className="panelSearch">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Paper ya subject dhundo…"
            aria-label="Papers search karo"
          />
        </label>

        <div className="panelFilter">
          <span className="field_label">Course</span>
          <div className="chipRow">
            <button
              type="button"
              className={`chip${course === "all" ? " is-active" : ""}`}
              onClick={() => setCourse("all")}
            >
              Sab
            </button>
            {courses.map((entry) => (
              <button
                key={entry}
                type="button"
                className={`chip${course === entry ? " is-active" : ""}`}
                onClick={() => setCourse(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
        </div>

        <div className="panelFilter">
          <span className="field_label">Year</span>
          <div className="chipRow">
            <button
              type="button"
              className={`chip${year === "all" ? " is-active" : ""}`}
              onClick={() => setYear("all")}
            >
              Sab
            </button>
            {years.map((entry) => (
              <button
                key={entry}
                type="button"
                className={`chip${year === entry ? " is-active" : ""}`}
                onClick={() => setYear(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
        </div>

        <div className="panelFilter">
          <span className="field_label">Semester</span>
          <div className="chipRow">
            <button
              type="button"
              className={`chip${semester === "all" ? " is-active" : ""}`}
              onClick={() => setSemester("all")}
            >
              Sab
            </button>
            {semesters.map((entry) => (
              <button
                key={entry}
                type="button"
                className={`chip${semester === entry ? " is-active" : ""}`}
                onClick={() => setSemester(entry)}
              >
                {semesterLabel(entry)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <p className="formError">{error}</p>}

      {!papers ? (
        <PanelLoading label="Papers load ho rahe hain…" />
      ) : visible.length === 0 ? (
        <div className="libEmpty">
          <span className="libEmpty_icon">
            <Icon name="search" size={28} />
          </span>
          <h2>Koi paper nahi mila</h2>
          <p>Filter hatao ya naya paper add karo.</p>
          <Link to="/admin/new" className="button button--primary">
            Naya paper add karo
          </Link>
        </div>
      ) : (
        <div className="panelList">
          {visible.map((paper) => (
            <article className="panelPaper" key={paper.id}>
              <div className="panelPaper_main">
                <div className="panelPaper_tags">
                  <StatusPill
                    status={paper.status}
                    label={
                      paper.status === "published"
                        ? "Published"
                        : paper.status === "draft"
                          ? "Draft"
                          : "Pending"
                    }
                  />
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
              </div>
              <div className="panelPaperActions">
                <Link
                  to={`/admin/${paper.id}/edit`}
                  className="button button--ghost button--sm"
                >
                  <Icon name="edit" size={15} />
                  Edit karo
                </Link>
                <button
                  type="button"
                  className="button button--ghost button--sm"
                  onClick={() => void togglePublish(paper)}
                  disabled={busyId === paper.id}
                >
                  <Icon
                    name={paper.status === "published" ? "lock" : "check"}
                    size={15}
                  />
                  {paper.status === "published" ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  className="button button--ghost button--sm panelDanger"
                  onClick={() => void remove(paper)}
                  disabled={busyId === paper.id}
                >
                  <Icon name="trash" size={15} />
                  Delete karo
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </PanelPage>
  );
}
