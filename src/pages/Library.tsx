import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import { usePublicLibrary } from "../lib/usePaperLibrary";
import {
  catalogFor,
  courseHint,
  isPlaceholder,
  kindLabel,
  semesterLabel,
  type Paper,
  type PaperLibrary,
} from "../lib/papers";

type Mode = "pyq" | "syllabus";
type Crumb = { label: string; to: string };

function Crumbs({ trail }: { trail: Crumb[] }) {
  return (
    <nav className="libCrumbs" aria-label="Breadcrumb">
      {trail.map((crumb, index) => {
        const last = index === trail.length - 1;
        return (
          <span key={`${crumb.to}-${index}`} className="libCrumbs_item">
            {last ? (
              <span aria-current="page">{crumb.label}</span>
            ) : (
              <Link to={crumb.to}>{crumb.label}</Link>
            )}
            {!last && <Icon name="chevron-right" size={13} />}
          </span>
        );
      })}
    </nav>
  );
}

function Actions({ back }: { back: string }) {
  return (
    <div className="libActions">
      <Link to={back} className="button button--ghost">
        <Icon name="arrow-left" size={17} />
        Wapas jao
      </Link>
      <Link to="/" className="button button--ghost">
        <Icon name="home" size={17} />
        Home
      </Link>
    </div>
  );
}

function Missing({ mode }: { mode: Mode }) {
  return (
    <>
      <Crumbs
        trail={[
          { label: "Home", to: "/" },
          {
            label: mode === "pyq" ? "PYQs" : "Syllabus",
            to: `/${mode === "pyq" ? "pyqs" : "syllabus"}`,
          },
          { label: "Nahi mila", to: "#" },
        ]}
      />
      <Actions back={mode === "pyq" ? "/pyqs" : "/syllabus"} />
      <div className="libEmpty">
        <span className="libEmpty_icon">
          <Icon name="compass" size={30} />
        </span>
        <h1>Yeh page nahi mila</h1>
        <p>Link purana lag raha hai. Neeche se phir se chuno.</p>
        <Link
          to={`/${mode === "pyq" ? "pyqs" : "syllabus"}`}
          className="button button--primary"
        >
          {mode === "pyq" ? "PYQs kholo" : "Syllabus kholo"}
        </Link>
      </div>
    </>
  );
}

function LibraryLoading() {
  return (
    <div className="libPage" aria-busy="true">
      <div className="libLoading">
        <span className="libEmpty_icon">
          <Icon name="book" size={26} />
        </span>
        <h1>Papers load ho rahe hain…</h1>
        <p>Ek second, library khul rahi hai.</p>
        <span className="skeleton skeleton--title" />
        <span className="skeleton" />
      </div>
    </div>
  );
}

function LibraryError({
  message,
  retry,
}: {
  message: string;
  retry: () => void;
}) {
  return (
    <div className="libPage">
      <div className="libEmpty">
        <span className="libEmpty_icon">
          <Icon name="alert" size={30} />
        </span>
        <h1>Library load nahi hui</h1>
        <p>{message || "Network thoda slow lag raha hai. Phir try karo."}</p>
        <div className="libActions">
          <button type="button" className="button button--primary" onClick={retry}>
            Phir try karo
          </button>
          <Link to="/" className="button button--ghost">
            Home jao
          </Link>
        </div>
      </div>
    </div>
  );
}

function CourseCards({ mode, data }: { mode: Mode; data: PaperLibrary }) {
  return (
    <div className="libGrid libGrid--courses">
      {data.courses.map((course) => {
        const count = data.papers.filter(
          (paper) =>
            paper.kind === (mode === "pyq" ? "pyq" : "syllabus") &&
            paper.course === course.code
        ).length;
        return (
          <Link
            key={course.code}
            to={`/${mode === "pyq" ? "pyqs" : "syllabus"}/${course.code.toLowerCase()}`}
            className="libCard libCard--big"
          >
            <span className="libCard_icon">
              <Icon name="cap" size={24} />
            </span>
            <span className="libCard_body">
              <strong>{course.name}</strong>
              <span>{courseHint(course.code)}</span>
              <span className="libCard_meta">
                {count} {mode === "pyq" ? "papers total" : "syllabus docs"}
              </span>
            </span>
            <Icon name="arrow-right" size={20} className="libCard_arrow" />
          </Link>
        );
      })}
    </div>
  );
}

function YearCards({ course, data }: { course: string; data: PaperLibrary }) {
  return (
    <div className="libGrid">
      {data.years.map((row) => {
        const count = data.papers.filter(
          (paper) =>
            paper.kind === "pyq" &&
            paper.course === course &&
            paper.year === row.year
        ).length;
        return (
          <Link
            key={row.year}
            to={`/pyqs/${course.toLowerCase()}/${row.year}`}
            className="libCard"
          >
            <span className="libCard_icon">
              <Icon name="book" size={22} />
            </span>
            <span className="libCard_body">
              <strong>{row.year}</strong>
              <span>
                {count} {count === 1 ? "paper" : "papers"}
              </span>
            </span>
            <Icon name="chevron-right" size={19} className="libCard_arrow" />
          </Link>
        );
      })}
    </div>
  );
}

function SemesterCards({
  mode,
  course,
  year,
  data,
}: {
  mode: Mode;
  course: string;
  year?: number;
  data: PaperLibrary;
}) {
  return (
    <div className="libGrid libGrid--sem">
      {data.semesters.map((row) => {
        const count = data.papers.filter(
          (paper) =>
            paper.kind === (mode === "pyq" ? "pyq" : "syllabus") &&
            paper.course === course &&
            (mode === "pyq" ? paper.year === year : true) &&
            paper.semester === row.number
        ).length;
        return (
          <Link
            key={row.number}
            to={`/${mode === "pyq" ? "pyqs" : "syllabus"}/${course.toLowerCase()}/${
              mode === "pyq" ? `${year}/` : ""
            }sem-${row.number}`}
            className="libCard"
          >
            <span className="libCard_icon">
              <Icon name="grid" size={21} />
            </span>
            <span className="libCard_body">
              <strong>{semesterLabel(row.number)}</strong>
              <span>
                {count} {mode === "pyq" ? "papers" : "syllabus docs"}
              </span>
            </span>
            <Icon name="chevron-right" size={19} className="libCard_arrow" />
          </Link>
        );
      })}
    </div>
  );
}

function SubjectCards({
  mode,
  course,
  year,
  semester,
  data,
}: {
  mode: Mode;
  course: string;
  year?: number;
  semester: number;
  data: PaperLibrary;
}) {
  const subjects = catalogFor(data, course, semester);

  if (subjects.length === 0) {
    return (
      <div className="libEmpty">
        <span className="libEmpty_icon">
          <Icon name="book" size={30} />
        </span>
        <h2>Is semester ke subjects abhi add nahi hue</h2>
        <p>Thoda time do. Admin naye subjects add kar raha hai.</p>
      </div>
    );
  }

  return (
    <div className="libGrid">
      {subjects.map((subject) => {
        const count = data.papers.filter(
          (paper) =>
            paper.kind === (mode === "pyq" ? "pyq" : "syllabus") &&
            paper.course === course &&
            (mode === "pyq" ? paper.year === year : true) &&
            paper.semester === semester &&
            paper.subject.toLowerCase() === subject.toLowerCase()
        ).length;
        const base =
          mode === "pyq"
            ? `/pyqs/${course.toLowerCase()}/${year}/sem-${semester}/${encodeURIComponent(subject)}`
            : `/syllabus/${course.toLowerCase()}/sem-${semester}/${encodeURIComponent(subject)}`;
        return (
          <Link key={subject} to={base} className="libCard">
            <span className="libCard_icon">
              <Icon name="book" size={21} />
            </span>
            <span className="libCard_body">
              <strong>{subject}</strong>
              <span>
                {count > 0
                  ? `${count} ${
                      mode === "pyq"
                        ? count === 1
                          ? "paper"
                          : "papers"
                        : "syllabus link"
                    }`
                  : "Abhi kuch nahi"}
              </span>
            </span>
            <Icon name="chevron-right" size={19} className="libCard_arrow" />
          </Link>
        );
      })}
    </div>
  );
}

function PaperList({
  mode,
  course,
  year,
  semester,
  subject,
  data,
}: {
  mode: Mode;
  course: string;
  year?: number;
  semester: number;
  subject: string;
  data: PaperLibrary;
}) {
  const rows: Paper[] = data.papers.filter(
    (paper) =>
      paper.kind === (mode === "pyq" ? "pyq" : "syllabus") &&
      paper.course === course &&
      (mode === "pyq" ? paper.year === year : true) &&
      paper.semester === semester &&
      paper.subject.toLowerCase() === subject.toLowerCase()
  );

  if (rows.length === 0) {
    return (
      <div className="libEmpty">
        <span className="libEmpty_icon">
          <Icon name="book" size={30} />
        </span>
        <h2>Abhi tak is subject ka koi paper nahi hai</h2>
        <p>
          {subject} ke {mode === "pyq" ? "PYQ" : "syllabus"} abhi upload nahi
          hue. Baad mein wapas aana.
        </p>
        <Link
          to={
            mode === "pyq"
              ? `/pyqs/${course.toLowerCase()}/${year}/sem-${semester}`
              : `/syllabus/${course.toLowerCase()}/sem-${semester}`
          }
          className="button button--primary"
        >
          Doosra subject chuno
        </Link>
      </div>
    );
  }

  return (
    <div className="libPaperList">
      {rows.map((paper) => {
        const meta =
          mode === "pyq"
            ? `${paper.course} · ${paper.year} · ${semesterLabel(semester)} · ${paper.subject}`
            : `${paper.course} · ${semesterLabel(semester)} · ${paper.subject}`;
        const inner = (
          <>
            <span className="libPaper_icon">
              <Icon name={paper.type === "file" ? "book" : "external"} size={22} />
            </span>
            <span className="libPaper_body">
              <strong>{paper.title}</strong>
              <span className="libPaper_meta">{meta}</span>
              <span className="libPaper_tags">
                <span className="libTag">
                  {paper.type === "file" ? "PDF" : "Drive"}
                </span>
                <span className="libTag">{kindLabel(paper.kind)}</span>
                {isPlaceholder(paper.drive_url) && (
                  <span className="libTag libTag--warn">PLACEHOLDER</span>
                )}
              </span>
            </span>
            <span className="libPaper_cta">
              {paper.type === "file"
                ? mode === "pyq"
                  ? "Paper kholo"
                  : "Syllabus kholo"
                : "Drive par kholo"}
              <Icon name="arrow-right" size={17} />
            </span>
          </>
        );

        return paper.type === "drive" &&
          paper.drive_url &&
          !isPlaceholder(paper.drive_url) ? (
          <a
            key={paper.id}
            href={paper.drive_url}
            target="_blank"
            rel="noopener noreferrer"
            className="libPaper"
          >
            {inner}
          </a>
        ) : (
          <Link key={paper.id} to={`/paper/${paper.id}`} className="libPaper">
            {inner}
          </Link>
        );
      })}
    </div>
  );
}

/** One component, dono libraries ke saare steps. URL hi state hai. */
export default function Library({ mode }: { mode: Mode }) {
  const params = useParams<{
    course?: string;
    year?: string;
    semester?: string;
    subject?: string;
  }>();
  const { data, loading, error, reload } = usePublicLibrary();

  const root = mode === "pyq" ? "/pyqs" : "/syllabus";
  const course = data?.courses.find(
    (entry) => entry.code.toLowerCase() === (params.course ?? "").toLowerCase()
  );
  const year = params.year ? Number(params.year) : undefined;
  const yearExists = data?.years.some((entry) => entry.year === year) ?? false;
  const semesterMatch = params.semester?.match(/^sem-(\d+)$/);
  const semester = semesterMatch ? Number(semesterMatch[1]) : undefined;
  const semesterExists =
    data?.semesters.some((entry) => entry.number === semester) ?? false;
  const subjectParam = params.subject
    ? decodeURIComponent(params.subject)
    : undefined;

  if (loading && !data) return <LibraryLoading />;
  if (error || !data) {
    return <LibraryError message={error ?? "Data nahi aaya"} retry={reload} />;
  }

  if (!course) {
    if (params.course) return <Missing mode={mode} />;
    return (
      <div className="libPage">
        <Crumbs
          trail={[
            { label: "Home", to: "/" },
            { label: mode === "pyq" ? "PYQs" : "Syllabus", to: root },
          ]}
        />
        <Actions back="/" />
        <header className="libIntro">
          <span className="eyebrow">
            <Icon name={mode === "pyq" ? "book" : "cap"} size={16} />
            {mode === "pyq" ? "PYQ Library" : "Syllabus Library"}
          </span>
          <h1>Konsa course hai tumhara?</h1>
          <p>
            {mode === "pyq"
              ? "Course chuno, phir year, semester aur subject. Paper seedha khulega."
              : "Course chuno, phir semester aur subject. Syllabus seedha khulega."}
          </p>
        </header>
        {data.courses.length === 0 ? (
          <div className="libEmpty">
            <span className="libEmpty_icon">
              <Icon name="cap" size={30} />
            </span>
            <h2>Abhi koi course add nahi hua</h2>
            <p>Admin pehla course add karega, phir yahan dikhega.</p>
          </div>
        ) : (
          <CourseCards mode={mode} data={data} />
        )}
      </div>
    );
  }

  if (mode === "pyq" && (year === undefined || !yearExists)) {
    if (params.year) return <Missing mode={mode} />;
    return (
      <div className="libPage">
        <Crumbs
          trail={[
            { label: "Home", to: "/" },
            { label: "PYQs", to: "/pyqs" },
            { label: course.name, to: `/pyqs/${course.code.toLowerCase()}` },
          ]}
        />
        <Actions back="/pyqs" />
        <header className="libIntro">
          <span className="eyebrow">
            <Icon name="book" size={16} />
            {course.name} · PYQs
          </span>
          <h1>Year select karo</h1>
          <p>Kis saal ka paper chahiye? Year pe tap karo.</p>
        </header>
        <YearCards course={course.code} data={data} />
      </div>
    );
  }

  if (semester === undefined || !semesterExists) {
    if (params.semester) return <Missing mode={mode} />;
    const back =
      mode === "pyq" ? `/pyqs/${course.code.toLowerCase()}` : "/syllabus";
    return (
      <div className="libPage">
        <Crumbs
          trail={[
            { label: "Home", to: "/" },
            { label: mode === "pyq" ? "PYQs" : "Syllabus", to: root },
            {
              label: course.name,
              to: `${root}/${course.code.toLowerCase()}`,
            },
            ...(mode === "pyq" && year
              ? [
                  {
                    label: String(year),
                    to: `/pyqs/${course.code.toLowerCase()}/${year}`,
                  },
                ]
              : []),
            { label: "Semester", to: "#" },
          ]}
        />
        <Actions back={back} />
        <header className="libIntro">
          <span className="eyebrow">
            <Icon name="grid" size={16} />
            {course.name}
            {mode === "pyq" && year ? ` · ${year}` : ""}
          </span>
          <h1>Semester chuno</h1>
          <p>Apna semester select karo. Uske baad subject aa jayega.</p>
        </header>
        <SemesterCards
          mode={mode}
          course={course.code}
          year={year}
          data={data}
        />
      </div>
    );
  }

  const subjectPath =
    mode === "pyq"
      ? `/pyqs/${course.code.toLowerCase()}/${year}/sem-${semester}`
      : `/syllabus/${course.code.toLowerCase()}/sem-${semester}`;

  if (!subjectParam) {
    return (
      <div className="libPage">
        <Crumbs
          trail={[
            { label: "Home", to: "/" },
            { label: mode === "pyq" ? "PYQs" : "Syllabus", to: root },
            { label: course.name, to: `${root}/${course.code.toLowerCase()}` },
            ...(mode === "pyq" && year
              ? [
                  {
                    label: String(year),
                    to: `/pyqs/${course.code.toLowerCase()}/${year}`,
                  },
                ]
              : []),
            { label: semesterLabel(semester), to: subjectPath },
          ]}
        />
        <Actions
          back={
            mode === "pyq"
              ? `/pyqs/${course.code.toLowerCase()}/${year}`
              : `/syllabus/${course.code.toLowerCase()}`
          }
        />
        <header className="libIntro">
          <span className="eyebrow">
            <Icon name="book" size={16} />
            {course.name}
            {mode === "pyq" && year ? ` · ${year}` : ""} ·{" "}
            {semesterLabel(semester)}
          </span>
          <h1>Subject chuno</h1>
          <p>Jis subject ka paper chahiye, uspe tap karo.</p>
        </header>
        <SubjectCards
          mode={mode}
          course={course.code}
          year={year}
          semester={semester}
          data={data}
        />
      </div>
    );
  }

  const knownSubject = catalogFor(data, course.code, semester).find(
    (entry) => entry.toLowerCase() === subjectParam.toLowerCase()
  );
  if (!knownSubject) return <Missing mode={mode} />;

  const rows = data.papers.filter(
    (paper) =>
      paper.kind === (mode === "pyq" ? "pyq" : "syllabus") &&
      paper.course === course.code &&
      (mode === "pyq" ? paper.year === year : true) &&
      paper.semester === semester &&
      paper.subject.toLowerCase() === knownSubject.toLowerCase()
  );

  return (
    <div className="libPage">
      <Crumbs
        trail={[
          { label: "Home", to: "/" },
          { label: mode === "pyq" ? "PYQs" : "Syllabus", to: root },
          { label: course.name, to: `${root}/${course.code.toLowerCase()}` },
          ...(mode === "pyq" && year
            ? [
                {
                  label: String(year),
                  to: `/pyqs/${course.code.toLowerCase()}/${year}`,
                },
              ]
            : []),
          { label: semesterLabel(semester), to: subjectPath },
          {
            label: knownSubject,
            to: `${subjectPath}/${encodeURIComponent(knownSubject)}`,
          },
        ]}
      />
      <Actions back={subjectPath} />
      <header className="libIntro">
        <span className="eyebrow">
          <Icon name="book" size={16} />
          {course.name}
          {mode === "pyq" && year ? ` · ${year}` : ""} ·{" "}
          {semesterLabel(semester)}
        </span>
        <h1>{knownSubject}</h1>
        {rows.length > 0 && (
          <p>
            {mode === "pyq"
              ? "Neeche se paper kholo. File hai to yahin khulega, Drive hai to naye tab mein."
              : "Neeche se syllabus kholo. File hai to yahin khulega, Drive hai to naye tab mein."}
          </p>
        )}
      </header>
      <PaperList
        mode={mode}
        course={course.code}
        year={year}
        semester={semester}
        subject={knownSubject}
        data={data}
      />
    </div>
  );
}
