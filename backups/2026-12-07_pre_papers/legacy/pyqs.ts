// ============================================================
// PYQwala library data — one file, no backend.
//
// Naya paper add karna ho? Neeche `pyqs` array mein ek object add karo.
// Naya syllabus add karna ho? `syllabus` array mein ek object add karo.
// Naya year add karna ho? `years` array mein number add karo.
// Naya subject add karna ho? `subjectsByCourse` mein add karo.
//
// NOTE: neeche jo bhi URL mein PLACEHOLDER likha hai, wo demo link hai.
// Apna real Google Drive link daal ke usko replace karo.
// ============================================================

export type CourseCode = "BA" | "BSc" | "BCom";
export type PaperType = "file" | "drive";

export type Paper = {
  id: string;
  course: CourseCode;
  year: number;
  semester: number;
  subject: string;
  paperTitle: string;
  type: PaperType;
  url: string;
};

/** Same shape as a paper, bas year nahi hota — syllabus har saal same rehta hai. */
export type SyllabusDoc = Omit<Paper, "year">;

export const courses: {
  code: CourseCode;
  name: string;
  hint: string;
}[] = [
  { code: "BA", name: "BA", hint: "Arts / honours" },
  { code: "BSc", name: "BSc", hint: "Science" },
  { code: "BCom", name: "BCom", hint: "Commerce" },
];

/** Naya exam year yahan add karo — cards khud ban jayenge. */
export const years = [2026, 2025, 2024, 2023];

export const semesters = [
  { number: 1, label: "1st Sem" },
  { number: 2, label: "2nd Sem" },
  { number: 3, label: "3rd Sem" },
  { number: 4, label: "4th Sem" },
  { number: 5, label: "5th Sem" },
  { number: 6, label: "6th Sem" },
];

/**
 * Har course + semester ke subjects. Subject cards isi list se bante hain.
 * Agar kisi subject ka paper nahi hai, tab bhi card dikhega aur khulne par
 * "Abhi tak ... koi paper nahi hai" empty state aayega.
 */
export const subjectsByCourse: Record<CourseCode, Record<number, string[]>> = {
  BA: {
    1: ["Bengali", "English", "History", "Political Science", "Sociology"],
    2: ["Bengali", "English", "History", "Political Science", "Sociology"],
    3: ["Bengali", "English", "Education", "History", "Political Science", "Sociology"],
    4: ["Bengali", "English", "Education", "History", "Political Science", "Sociology"],
    5: ["Bengali", "English", "Education", "History", "Political Science", "Sociology"],
    6: ["Bengali", "English", "Education", "History", "Political Science", "Sociology"],
  },
  BSc: {
    1: ["Physics", "Chemistry", "Mathematics", "Botany", "Zoology"],
    2: ["Physics", "Chemistry", "Mathematics", "Botany", "Zoology"],
    3: ["Physics", "Chemistry", "Mathematics", "Botany", "Zoology"],
    4: ["Physics", "Chemistry", "Mathematics", "Botany", "Zoology"],
    5: ["Physics", "Chemistry", "Mathematics", "Botany", "Zoology"],
    6: ["Physics", "Chemistry", "Mathematics", "Botany", "Zoology"],
  },
  BCom: {
    1: ["Accountancy", "Business Studies", "Economics", "Commercial Law"],
    2: ["Accountancy", "Business Studies", "Economics", "Commercial Law"],
    3: ["Accountancy", "Business Studies", "Economics", "Commercial Law", "Statistics"],
    4: ["Accountancy", "Business Studies", "Economics", "Commercial Law", "Statistics"],
    5: ["Accountancy", "Business Studies", "Economics", "Commercial Law", "Statistics"],
    6: ["Accountancy", "Business Studies", "Economics", "Commercial Law", "Statistics"],
  },
};

// ------------------------------------------------------------
// PYQ papers
// ------------------------------------------------------------

export const pyqs: Paper[] = [
  {
    id: "ba-2025-sem5-english-01",
    course: "BA",
    year: 2025,
    semester: 5,
    subject: "English",
    paperTitle: "English — 2025 paper (PLACEHOLDER)",
    // PLACEHOLDER Drive link: apna real link yahan daalo.
    type: "drive",
    url: "https://drive.google.com/file/d/PLACEHOLDER_BA_2025_SEM5_ENGLISH/view",
  },
  {
    id: "ba-2025-sem5-education-01",
    course: "BA",
    year: 2025,
    semester: 5,
    subject: "Education",
    paperTitle: "Education — 2025 paper (PLACEHOLDER)",
    // PLACEHOLDER Drive link: apna real link yahan daalo.
    type: "drive",
    url: "https://drive.google.com/file/d/PLACEHOLDER_BA_2025_SEM5_EDUCATION/view",
  },
  {
    id: "ba-2025-sem5-sociology-01",
    course: "BA",
    year: 2025,
    semester: 5,
    subject: "Sociology",
    paperTitle: "Sociology — 2025 paper (PLACEHOLDER)",
    // PLACEHOLDER Drive link: apna real link yahan daalo.
    type: "drive",
    url: "https://drive.google.com/file/d/PLACEHOLDER_BA_2025_SEM5_SOCIOLOGY/view",
  },
  {
    id: "ba-2025-sem5-education-demo",
    course: "BA",
    year: 2025,
    semester: 5,
    subject: "Education",
    paperTitle: "DEMO PDF — built-in viewer test karo",
    // Demo local PDF: isko apne uploaded PDF se replace kar sakte ho.
    type: "file",
    url: "/papers/demo-paper.pdf",
  },
];

// ------------------------------------------------------------
// Syllabus documents
// ------------------------------------------------------------

export const syllabus: SyllabusDoc[] = [
  {
    id: "ba-sem5-english-syllabus",
    course: "BA",
    semester: 5,
    subject: "English",
    paperTitle: "English — syllabus (PLACEHOLDER)",
    // PLACEHOLDER Drive link: apna real link yahan daalo.
    type: "drive",
    url: "https://drive.google.com/file/d/PLACEHOLDER_BA_SEM5_ENGLISH_SYLLABUS/view",
  },
  {
    id: "ba-sem5-education-syllabus",
    course: "BA",
    semester: 5,
    subject: "Education",
    paperTitle: "Education — syllabus (PLACEHOLDER)",
    // PLACEHOLDER Drive link: apna real link yahan daalo.
    type: "drive",
    url: "https://drive.google.com/file/d/PLACEHOLDER_BA_SEM5_EDUCATION_SYLLABUS/view",
  },
  {
    id: "ba-sem5-sociology-syllabus",
    course: "BA",
    semester: 5,
    subject: "Sociology",
    paperTitle: "Sociology — syllabus (PLACEHOLDER)",
    // PLACEHOLDER Drive link: apna real link yahan daalo.
    type: "drive",
    url: "https://drive.google.com/file/d/PLACEHOLDER_BA_SEM5_SOCIOLOGY_SYLLABUS/view",
  },
];

// ------------------------------------------------------------
// helpers
// ------------------------------------------------------------

export function findCourse(value: string | undefined) {
  if (!value) return undefined;
  const wanted = value.toUpperCase();
  return courses.find((entry) => entry.code === wanted);
}

export function semesterLabel(value: number) {
  return semesters.find((entry) => entry.number === value)?.label ?? `${value} Sem`;
}

export function parseSemester(value: string | undefined) {
  if (!value) return undefined;
  const match = /^sem-([1-6])$/.exec(value);
  return match ? Number(match[1]) : undefined;
}

export function subjectsFor(course: CourseCode, semester: number) {
  return subjectsByCourse[course]?.[semester] ?? [];
}

export function papersFor(
  course: CourseCode,
  year: number,
  semester: number,
  subject: string
) {
  return pyqs.filter(
    (paper) =>
      paper.course === course &&
      paper.year === year &&
      paper.semester === semester &&
      paper.subject === subject
  );
}

export function syllabusFor(course: CourseCode, semester: number, subject: string) {
  return syllabus.filter(
    (doc) =>
      doc.course === course && doc.semester === semester && doc.subject === subject
  );
}

export function papersInYear(course: CourseCode, year: number) {
  return pyqs.filter((paper) => paper.course === course && paper.year === year);
}

export function allPapers() {
  return [...pyqs, ...syllabus];
}

export function findPaper(id: string | undefined) {
  if (!id) return undefined;
  return allPapers().find((paper) => paper.id === id);
}

export function isPlaceholder(url: string) {
  return url.includes("PLACEHOLDER");
}

/** File-type paper ka seedha viewer route. */
export function paperHref(paper: Paper | SyllabusDoc) {
  return paper.type === "file" ? `/paper/${paper.id}` : paper.url;
}
