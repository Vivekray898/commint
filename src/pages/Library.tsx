import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import {
  courses,
  findCourse,
  isPlaceholder,
  papersFor,
  papersInYear,
  parseSemester,
  pyqs,
  semesterLabel,
  semesters,
  subjectsFor,
  syllabusFor,
  years,
  type CourseCode,
  type Paper,
  type SyllabusDoc,
} from "../data/pyqs";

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
          { label: mode === "pyq" ? "PYQs" : "Syllabus", to: `/${mode === "pyq" ? "pyqs" : "syllabus"}` },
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
        <Link to={`/${mode === "pyq" ? "pyqs" : "syllabus"}`} className="button button--primary">
          {mode === "pyq" ? "PYQs kholo" : "Syllabus kholo"}
        </Link>
      </div>
    </>
  );
}

function CourseCards({ mode }: { mode: Mode }) {
  return (
    <div className="libGrid libGrid--courses">
      {courses.map((course) => {
        const count =
          mode === "pyq"
            ? pyqs.filter((paper) => paper.course === course.code).length
            : 0;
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
              <span>{course.hint}</span>
              {mode === "pyq" && (
                <span className="libCard_meta">{count} papers total</span>
              )}
            </span>
            <Icon name="arrow-right" size={20} className="libCard_arrow" />
          </Link>
        );
      })}
    </div>
  );
}

function YearCards({ course }: { course: CourseCode }) {
  return (
    <div className="libGrid">
      {years.map((year) => (
        <Link
          key={year}
          to={`/pyqs/${course.toLowerCase()}/${year}`}
          className="libCard"
        >
          <span className="libCard_icon">
            <Icon name="book" size={22} />
          </span>
          <span className="libCard_body">
            <strong>{year}</strong>
            <span>{papersInYear(course, year).length} papers</span>
          </span>
          <Icon name="chevron-right" size={19} className="libCard_arrow" />
        </Link>
      ))}
    </div>
  );
}

function SemesterCards({
  mode,
  course,
  year,
}: {
  mode: Mode;
  course: CourseCode;
  year?: number;
}) {
  return (
    <div className="libGrid libGrid--sem">
      {semesters.map((semester) => {
        const count =
          mode === "pyq" && year
            ? papersInYear(course, year).filter((paper) => paper.semester === semester.number)
                .length
            : 0;
        return (
          <Link
            key={semester.number}
            to={`/${mode === "pyq" ? "pyqs" : "syllabus"}/${course.toLowerCase()}/${
              mode === "pyq" ? `${year}/` : ""
            }sem-${semester.number}`}
            className="libCard"
          >
            <span className="libCard_icon">
              <Icon name="grid" size={21} />
            </span>
            <span className="libCard_body">
              <strong>{semester.label}</strong>
              {mode === "pyq" && <span>{count} papers</span>}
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
}: {
  mode: Mode;
  course: CourseCode;
  year?: number;
  semester: number;
}) {
  const subjects = subjectsFor(course, semester);

  if (subjects.length === 0) {
    return (
      <div className="libEmpty">
        <span className="libEmpty_icon">
          <Icon name="book" size={30} />
        </span>
        <h2>Is semester ke subjects abhi add nahi hue</h2>
        <p>Thoda time do, ya apne course ka paper forum mein daal do.</p>
      </div>
    );
  }

  return (
    <div className="libGrid">
      {subjects.map((subject) => {
        const count =
          mode === "pyq" && year
            ? papersFor(course, year, semester, subject).length
            : syllabusFor(course, semester, subject).length;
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
                  ? mode === "pyq"
                    ? `${count} ${count === 1 ? "paper" : "papers"}`
                    : `${count} ${count === 1 ? "syllabus link" : "syllabus links"}`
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
}: {
  mode: Mode;
  course: CourseCode;
  year?: number;
  semester: number;
  subject: string;
}) {
  const rows: (Paper | SyllabusDoc)[] =
    mode === "pyq" && year
      ? papersFor(course, year, semester, subject)
      : syllabusFor(course, semester, subject);

  if (rows.length === 0) {
    return (
      <div className="libEmpty">
        <span className="libEmpty_icon">
          <Icon name="book" size={30} />
        </span>
        <h2>Abhi tak is subject ka koi paper nahi hai</h2>
        <p>
          {subject} ke {mode === "pyq" ? "PYQ" : "syllabus"} abhi upload nahi hue.
          Baad mein wapas aana.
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
            ? `${paper.course} · ${year} · ${semesterLabel(semester)} · ${paper.subject}`
            : `${paper.course} · ${semesterLabel(semester)} · ${paper.subject}`;
        const inner = (
          <>
            <span className="libPaper_icon">
              <Icon name={paper.type === "file" ? "book" : "external"} size={22} />
            </span>
            <span className="libPaper_body">
              <strong>{paper.paperTitle}</strong>
              <span className="libPaper_meta">{meta}</span>
              <span className="libPaper_tags">
                <span className="libTag">{paper.type === "file" ? "PDF" : "Drive"}</span>
                {isPlaceholder(paper.url) && (
                  <span className="libTag libTag--warn">PLACEHOLDER</span>
                )}
              </span>
            </span>
            <span className="libPaper_cta">
              {isPlaceholder(paper.url)
                ? "Placeholder hai"
                : paper.type === "file"
                  ? "Paper kholo"
                  : "Drive par kholo"}
              <Icon name="arrow-right" size={17} />
            </span>
          </>
        );

        return paper.type === "drive" && !isPlaceholder(paper.url) ? (
          <a
            key={paper.id}
            href={paper.url}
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

  const root = mode === "pyq" ? "/pyqs" : "/syllabus";
  const course = findCourse(params.course);
  const year = params.year ? Number(params.year) : undefined;
  const semester = parseSemester(params.semester);
  const subjectParam = params.subject ? decodeURIComponent(params.subject) : undefined;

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
        <CourseCards mode={mode} />
      </div>
    );
  }

  if (mode === "pyq" && (year === undefined || !years.includes(year))) {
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
        <YearCards course={course.code} />
      </div>
    );
  }

  if (semester === undefined) {
    if (params.semester) return <Missing mode={mode} />;
    const back =
      mode === "pyq"
        ? `/pyqs/${course.code.toLowerCase()}`
        : "/syllabus";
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
              ? [{ label: String(year), to: `/pyqs/${course.code.toLowerCase()}/${year}` }]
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
        <SemesterCards mode={mode} course={course.code} year={year} />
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
            {mode === "pyq" && year ? ` · ${year}` : ""} · {semesterLabel(semester)}
          </span>
          <h1>Subject chuno</h1>
          <p>Jis subject ka paper chahiye, uspe tap karo.</p>
        </header>
        <SubjectCards
          mode={mode}
          course={course.code}
          year={year}
          semester={semester}
        />
      </div>
    );
  }

  const knownSubject = subjectsFor(course.code, semester).find(
    (entry) => entry.toLowerCase() === subjectParam.toLowerCase()
  );
  if (!knownSubject) return <Missing mode={mode} />;

  const rows =
    mode === "pyq" && year
      ? papersFor(course.code, year, semester, knownSubject)
      : syllabusFor(course.code, semester, knownSubject);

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
          {mode === "pyq" && year ? ` · ${year}` : ""} · {semesterLabel(semester)}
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
      />
    </div>
  );
}
