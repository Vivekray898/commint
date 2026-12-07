import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import {
  findPaper,
  isPlaceholder,
  semesterLabel,
  type Paper,
  type SyllabusDoc,
} from "../data/pyqs";

function Paths({ paper }: { paper: Paper | SyllabusDoc }) {
  const isPyq = "year" in paper;
  const root = isPyq ? "/pyqs" : "/syllabus";
  const subjectTo = isPyq
    ? `/pyqs/${paper.course.toLowerCase()}/${paper.year}/sem-${paper.semester}/${encodeURIComponent(
        paper.subject
      )}`
    : `/syllabus/${paper.course.toLowerCase()}/sem-${paper.semester}/${encodeURIComponent(
        paper.subject
      )}`;
  const crumb = [
    { label: "Home", to: "/" },
    { label: isPyq ? "PYQs" : "Syllabus", to: root },
    { label: paper.course, to: `${root}/${paper.course.toLowerCase()}` },
    ...(isPyq
      ? [
          {
            label: String(paper.year),
            to: `/pyqs/${paper.course.toLowerCase()}/${paper.year}`,
          },
        ]
      : []),
    {
      label: semesterLabel(paper.semester),
      to: isPyq
        ? `/pyqs/${paper.course.toLowerCase()}/${paper.year}/sem-${paper.semester}`
        : `/syllabus/${paper.course.toLowerCase()}/sem-${paper.semester}`,
    },
    { label: paper.subject, to: subjectTo },
    { label: isPyq ? "Paper" : "Syllabus", to: "#" },
  ];
  return { subjectTo, crumb };
}

/** File papers yahin khulte hain — built-in PDF viewer + download. */
export default function PaperView() {
  const { paperId } = useParams<{ paperId: string }>();
  const paper = findPaper(paperId);

  if (!paper) {
    return (
      <div className="libPage">
        <div className="libEmpty">
          <span className="libEmpty_icon">
            <Icon name="compass" size={30} />
          </span>
          <h1>Yeh paper nahi mila</h1>
          <p>Link purana lag raha hai. Library se phir se kholo.</p>
          <Link to="/pyqs" className="button button--primary">
            PYQs kholo
          </Link>
        </div>
      </div>
    );
  }

  const { subjectTo, crumb } = Paths({ paper });
  const isDrive = paper.type === "drive";
  const isSyllabus = !("year" in paper);

  return (
    <div className="libPage">
      <nav className="libCrumbs" aria-label="Breadcrumb">
        {crumb.map((entry, index) => {
          const last = index === crumb.length - 1;
          return (
            <span key={`${entry.to}-${index}`} className="libCrumbs_item">
              {last ? (
                <span aria-current="page">{entry.label}</span>
              ) : (
                <Link to={entry.to}>{entry.label}</Link>
              )}
              {!last && <Icon name="chevron-right" size={13} />}
            </span>
          );
        })}
      </nav>

      <div className="libActions">
        <Link to={subjectTo} className="button button--ghost">
          <Icon name="arrow-left" size={17} />
          Wapas jao
        </Link>
        <Link to="/" className="button button--ghost">
          <Icon name="home" size={17} />
          Home
        </Link>
      </div>

      <header className="libIntro libIntro--paper">
        <span className="eyebrow">
          <Icon name={isDrive ? "external" : "book"} size={16} />
          {paper.course} · {semesterLabel(paper.semester)} · {paper.subject}
        </span>
        <h1>{paper.paperTitle}</h1>
        <div className="libTagRow">
          <span className="libTag">{isDrive ? "Google Drive" : "PDF"}</span>
          {isPlaceholder(paper.url) && (
            <span className="libTag libTag--warn">PLACEHOLDER link</span>
          )}
        </div>
      </header>

      {isDrive ? (
        <div className="libOpen">
          {isPlaceholder(paper.url) ? (
            <>
              <p>
                Is {isSyllabus ? "syllabus" : "paper"} ka real Drive link abhi
                add nahi hua. Jald aa jayega.
              </p>
              <p className="libHint">
                Yeh placeholder hai, isliye hum dead link nahi khol rahe.
              </p>
              <Link to={subjectTo} className="button button--primary">
                Wapas subject pe jao
              </Link>
            </>
          ) : (
            <>
              <p>Yeh {isSyllabus ? "syllabus" : "paper"} Google Drive par hai. Naye tab mein khulega.</p>
              <a
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="button button--primary button--lg"
              >
                Drive par kholo
                <Icon name="external" size={17} />
              </a>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="pdfActions">
            <a
              href={paper.url}
              download
              className="button button--primary"
            >
              Download karo
              <Icon name="arrow-right" size={17} />
            </a>
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className="button button--ghost"
            >
              Naye tab mein kholo
              <Icon name="external" size={16} />
            </a>
          </div>
          <div className="pdfShell">
            <iframe
              src={paper.url}
              title={paper.paperTitle}
              className="pdfFrame"
            />
          </div>
          <p className="libHint">
            PDF nahi dikh raha? Upar &ldquo;Naye tab mein kholo&rdquo; pe tap karo.
          </p>
        </>
      )}
    </div>
  );
}
