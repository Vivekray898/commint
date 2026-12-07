import { useEffect, useMemo, useState } from "react";
import Icon from "../../components/Icon";
import {
  addPaperCourse,
  addPaperSemester,
  addPaperSubject,
  addPaperYear,
  catalogFor,
  loadPublicLibrary,
  semesterLabel,
  type PaperLibrary,
} from "../../lib/papers";
import {
  PanelError,
  PanelIntro,
  PanelLoading,
  PanelPage,
} from "./paperUi";

export default function AdminOptions() {
  const [catalog, setCatalog] = useState<PaperLibrary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [courseCode, setCourseCode] = useState("");
  const [yearValue, setYearValue] = useState("");
  const [semValue, setSemValue] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [subjectCourse, setSubjectCourse] = useState("BA");
  const [subjectSem, setSubjectSem] = useState(5);

  const refresh = () => {
    loadPublicLibrary(true)
      .then(setCatalog)
      .catch((cause) =>
        setLoadError(cause instanceof Error ? cause.message : "Options load nahi hue")
      );
  };

  useEffect(() => {
    refresh();
  }, []);

  const subjects = useMemo(
    () => (catalog ? catalogFor(catalog, subjectCourse, subjectSem) : []),
    [catalog, subjectCourse, subjectSem]
  );

  async function run(
    key: string,
    action: () => Promise<void>,
    success: string
  ): Promise<boolean> {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(success);
      refresh();
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Add nahi hua");
      return false;
    } finally {
      setBusy(null);
    }
  }

  if (loadError) return <PanelError message={loadError} />;
  if (!catalog) return <PanelLoading label="Options load ho rahe hain…" />;

  return (
    <PanelPage
      trail={[
        { label: "Home", to: "/" },
        { label: "Admin", to: "/admin" },
        { label: "Options" },
      ]}
      back="/admin"
    >
      <PanelIntro
        icon="settings"
        eyebrow="Admin panel"
        title="Library ke options"
        lede="Course, year, semester aur subject add karo. Naya paper form mein turant dikhega."
      />

      {error && <p className="formError">{error}</p>}
      {notice && <p className="panelNotice">{notice}</p>}

      <div className="panelOptionsGrid">
        <section className="panelOption">
          <h2>Course</h2>
          <p className="field_hint">Chhota code likho, jaise MA ya MCom.</p>
          <form
            className="panelInlineForm"
            onSubmit={(event) => {
              event.preventDefault();
              void run(
                "course",
                () => addPaperCourse(courseCode),
                "Course add ho gaya"
              ).then((ok) => {
                if (ok) setCourseCode("");
              });
            }}
          >
            <input
              className="input"
              value={courseCode}
              onChange={(event) => setCourseCode(event.target.value)}
              placeholder="Naya course"
              maxLength={20}
            />
            <button
              type="submit"
              className="button button--primary button--sm"
              disabled={busy === "course"}
            >
              Add karo
            </button>
          </form>
          <div className="chipRow">
            {catalog.courses.map((course) => (
              <span className="chip is-static" key={course.code}>
                {course.name}
              </span>
            ))}
          </div>
        </section>

        <section className="panelOption">
          <h2>Year</h2>
          <p className="field_hint">Exam ka saal, jaise 2027.</p>
          <form
            className="panelInlineForm"
            onSubmit={(event) => {
              event.preventDefault();
              void run(
                "year",
                () => addPaperYear(Number(yearValue)),
                "Year add ho gaya"
              ).then((ok) => {
                if (ok) setYearValue("");
              });
            }}
          >
            <input
              className="input"
              type="number"
              value={yearValue}
              onChange={(event) => setYearValue(event.target.value)}
              placeholder="2027"
              min={2000}
              max={2100}
            />
            <button
              type="submit"
              className="button button--primary button--sm"
              disabled={busy === "year"}
            >
              Add karo
            </button>
          </form>
          <div className="chipRow">
            {catalog.years.map((row) => (
              <span className="chip is-static" key={row.year}>
                {row.year}
              </span>
            ))}
          </div>
        </section>

        <section className="panelOption">
          <h2>Semester</h2>
          <p className="field_hint">1 se 8 tak.</p>
          <form
            className="panelInlineForm"
            onSubmit={(event) => {
              event.preventDefault();
              void run(
                "sem",
                () => addPaperSemester(Number(semValue)),
                "Semester add ho gaya"
              ).then((ok) => {
                if (ok) setSemValue("");
              });
            }}
          >
            <input
              className="input"
              type="number"
              value={semValue}
              onChange={(event) => setSemValue(event.target.value)}
              placeholder="7"
              min={1}
              max={8}
            />
            <button
              type="submit"
              className="button button--primary button--sm"
              disabled={busy === "sem"}
            >
              Add karo
            </button>
          </form>
          <div className="chipRow">
            {catalog.semesters.map((row) => (
              <span className="chip is-static" key={row.number}>
                {semesterLabel(row.number)}
              </span>
            ))}
          </div>
        </section>

        <section className="panelOption panelOption--wide">
          <h2>Subject</h2>
          <p className="field_hint">Course aur semester chuno, phir naam likho.</p>
          <div className="panelOption_row">
            <div className="chipRow">
              {catalog.courses.map((course) => (
                <button
                  type="button"
                  key={course.code}
                  className={`chip${subjectCourse === course.code ? " is-active" : ""}`}
                  onClick={() => setSubjectCourse(course.code)}
                >
                  {course.name}
                </button>
              ))}
            </div>
            <div className="chipRow">
              {catalog.semesters.map((row) => (
                <button
                  type="button"
                  key={row.number}
                  className={`chip${subjectSem === row.number ? " is-active" : ""}`}
                  onClick={() => setSubjectSem(row.number)}
                >
                  {semesterLabel(row.number)}
                </button>
              ))}
            </div>
          </div>
          <form
            className="panelInlineForm"
            onSubmit={(event) => {
              event.preventDefault();
              void run(
                "subject",
                () => addPaperSubject(subjectCourse, subjectSem, subjectName),
                "Subject add ho gaya"
              ).then((ok) => {
                if (ok) setSubjectName("");
              });
            }}
          >
            <input
              className="input"
              value={subjectName}
              onChange={(event) => setSubjectName(event.target.value)}
              placeholder="Naya subject"
              maxLength={80}
            />
            <button
              type="submit"
              className="button button--primary button--sm"
              disabled={busy === "subject"}
            >
              <Icon name="plus" size={15} />
              Add karo
            </button>
          </form>
          <div className="chipRow">
            {subjects.map((subject) => (
              <span className="chip is-static" key={subject}>
                {subject}
              </span>
            ))}
            {subjects.length === 0 && (
              <span className="field_hint">Is semester mein abhi subject nahi hai.</span>
            )}
          </div>
        </section>
      </div>
    </PanelPage>
  );
}
