import { supabase } from "./supabase";

// ------------------------------------------------------------
// shapes — these names match the Supabase columns exactly
// ------------------------------------------------------------

export type PaperKind = "pyq" | "syllabus";
export type PaperType = "file" | "drive";
export type PaperStatus = "published" | "pending" | "rejected" | "draft";

export type Paper = {
  id: string;
  course: string;
  year: number | null;
  semester: number;
  subject: string;
  title: string;
  kind: PaperKind;
  type: PaperType;
  storage_path: string | null;
  drive_url: string | null;
  status: PaperStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type PaperCourse = {
  code: string;
  name: string;
  created_at: string;
};

export type PaperYear = { year: number; created_at: string };
export type PaperSemester = { number: number; created_at: string };
export type PaperSubject = {
  id: string;
  course: string;
  semester: number;
  name: string;
  created_at: string;
};

export type PaperCatalog = {
  courses: PaperCourse[];
  years: PaperYear[];
  semesters: PaperSemester[];
  subjects: PaperSubject[];
};

export type PaperLibrary = PaperCatalog & { papers: Paper[] };

export type PaperDraft = {
  course: string;
  year: number | null;
  semester: number;
  subject: string;
  title: string;
  kind: PaperKind;
  type: PaperType;
  status: PaperStatus;
  storagePath: string | null;
  driveUrl: string | null;
};

export type SavedPaper = {
  paper_id: string;
  created_at: string;
  paper: Paper | null;
};

// ------------------------------------------------------------
// labels + small helpers
// ------------------------------------------------------------

export const semesterNames = [
  "1st Sem",
  "2nd Sem",
  "3rd Sem",
  "4th Sem",
  "5th Sem",
  "6th Sem",
  "7th Sem",
  "8th Sem",
];

export function semesterLabel(number: number): string {
  return semesterNames[number - 1] ?? `${number} Sem`;
}

export function statusLabel(status: PaperStatus): string {
  if (status === "published") return "Approved";
  if (status === "pending") return "Pending";
  if (status === "rejected") return "Rejected";
  return "Draft";
}

export function kindLabel(kind: PaperKind): string {
  return kind === "pyq" ? "PYQ" : "Syllabus";
}

export function isPlaceholder(value: string | null | undefined): boolean {
  return Boolean(value && /placeholder/i.test(value));
}

export function paperRoute(paper: Paper): string {
  return `/paper/${paper.id}`;
}

export function subjectPath(paper: Paper): string {
  const base =
    paper.kind === "pyq"
      ? `/pyqs/${paper.course.toLowerCase()}${paper.year ? `/${paper.year}` : ""}`
      : `/syllabus/${paper.course.toLowerCase()}`;
  return `${base}/sem-${paper.semester}/${encodeURIComponent(paper.subject)}`;
}

export function catalogFor(
  catalog: PaperCatalog,
  course: string,
  semester: number
): string[] {
  return catalog.subjects
    .filter(
      (entry) =>
        entry.course.toLowerCase() === course.toLowerCase() &&
        entry.semester === semester
    )
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

export function courseName(catalog: PaperCatalog, code: string): string {
  return catalog.courses.find((entry) => entry.code === code)?.name ?? code;
}

export function courseHint(code: string): string {
  if (code === "BA") return "Arts / honours";
  if (code === "BSc") return "Science";
  if (code === "BCom") return "Commerce";
  return "Apna course";
}

/** Google Drive + OneDrive links only. A normal http link is rejected. */
export function cleanDriveUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    const allowed =
      host === "drive.google.com" ||
      host === "docs.google.com" ||
      host.endsWith(".google.com") ||
      host === "1drv.ms" ||
      host === "onedrive.live.com" ||
      host.endsWith(".sharepoint.com");
    return allowed ? url.toString() : null;
  } catch {
    return null;
  }
}

export function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

export function slugPart(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// ------------------------------------------------------------
// reading
// ------------------------------------------------------------

function fail(message: string, cause?: { message?: string } | null): Error {
  if (cause?.message) console.error(message, cause.message);
  return new Error(message);
}

async function readCatalog(): Promise<PaperCatalog> {
  const [courses, years, semesters, subjects] = await Promise.all([
    supabase.from("paper_courses").select("code,name,created_at").order("code"),
    supabase.from("paper_years").select("year,created_at").order("year", { ascending: false }),
    supabase.from("paper_semesters").select("number,created_at").order("number"),
    supabase
      .from("paper_subjects")
      .select("id,course,semester,name,created_at")
      .order("name"),
  ]);

  if (courses.error) throw fail("Course list load nahi hui", courses.error);
  if (years.error) throw fail("Year list load nahi hui", years.error);
  if (semesters.error) throw fail("Semester list load nahi hui", semesters.error);
  if (subjects.error) throw fail("Subject list load nahi hui", subjects.error);

  return {
    courses: (courses.data ?? []) as PaperCourse[],
    years: (years.data ?? []) as PaperYear[],
    semesters: (semesters.data ?? []) as PaperSemester[],
    subjects: (subjects.data ?? []) as PaperSubject[],
  };
}

let publicCache: { at: number; data: PaperLibrary } | null = null;

export function invalidatePaperCache(): void {
  publicCache = null;
}

export async function loadPublicLibrary(force = false): Promise<PaperLibrary> {
  if (!force && publicCache && Date.now() - publicCache.at < 10_000) {
    return publicCache.data;
  }

  const [catalog, papers] = await Promise.all([
    readCatalog(),
    supabase
      .from("papers")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false }),
  ]);

  if (papers.error) throw fail("Papers load nahi hue", papers.error);

  const data = { ...catalog, papers: (papers.data ?? []) as Paper[] };
  publicCache = { at: Date.now(), data };
  return data;
}

export async function loadPaper(id: string): Promise<Paper | null> {
  const { data, error } = await supabase
    .from("papers")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw fail("Paper load nahi hua", error);
  return (data as Paper | null) ?? null;
}

export async function loadAllPapers(): Promise<Paper[]> {
  const { data, error } = await supabase
    .from("papers")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw fail("Saare papers load nahi hue", error);
  return (data ?? []) as Paper[];
}

export async function loadPendingPapers(): Promise<Paper[]> {
  const { data, error } = await supabase
    .from("papers")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (error) throw fail("Pending queue load nahi hui", error);
  return (data ?? []) as Paper[];
}

export async function loadMySubmissions(userId: string): Promise<Paper[]> {
  const { data, error } = await supabase
    .from("papers")
    .select("*")
    .eq("created_by", userId)
    .order("created_at", { ascending: false });
  if (error) throw fail("Tumhare submitted papers load nahi hue", error);
  return (data ?? []) as Paper[];
}

export async function loadSavedPapers(userId: string): Promise<SavedPaper[]> {
  const { data, error } = await supabase
    .from("saved_papers")
    .select("paper_id,created_at,paper:papers!saved_papers_paper_id_fkey(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw fail("Saved papers load nahi hue", error);
  return (data ?? []) as unknown as SavedPaper[];
}

export async function loadSavedIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("saved_papers")
    .select("paper_id")
    .eq("user_id", userId);
  if (error) return new Set();
  return new Set((data ?? []).map((row) => row.paper_id as string));
}

export async function savePaper(userId: string, paperId: string): Promise<void> {
  const { error } = await supabase
    .from("saved_papers")
    .insert({ user_id: userId, paper_id: paperId });
  if (error) throw fail("Paper save nahi hua", error);
}

export async function unsavePaper(userId: string, paperId: string): Promise<void> {
  const { error } = await supabase
    .from("saved_papers")
    .delete()
    .eq("user_id", userId)
    .eq("paper_id", paperId);
  if (error) throw fail("Paper unsave nahi hua", error);
}

export async function loadRejectionReasons(
  paperIds: string[]
): Promise<Record<string, string>> {
  if (paperIds.length === 0) return {};
  const { data, error } = await supabase
    .from("paper_rejections")
    .select("paper_id,reason,created_at")
    .in("paper_id", paperIds)
    .order("created_at", { ascending: false });
  if (error) return {};
  const reasons: Record<string, string> = {};
  for (const row of data ?? []) {
    if (!reasons[row.paper_id as string]) {
      reasons[row.paper_id as string] = row.reason as string;
    }
  }
  return reasons;
}

export async function loadProfiles(
  ids: string[]
): Promise<Record<string, string>> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return {};
  const { data } = await supabase
    .from("profiles")
    .select("id,display_name")
    .in("id", unique);
  const map: Record<string, string> = {};
  for (const row of data ?? []) map[row.id as string] = row.display_name as string;
  return map;
}

// ------------------------------------------------------------
// writing
// ------------------------------------------------------------

export async function createPaper(draft: PaperDraft, userId: string): Promise<Paper> {
  const { data, error } = await supabase
    .from("papers")
    .insert({
      course: draft.course,
      year: draft.kind === "syllabus" ? null : draft.year,
      semester: draft.semester,
      subject: draft.subject,
      title: draft.title,
      kind: draft.kind,
      type: draft.type,
      storage_path: draft.type === "file" ? draft.storagePath : null,
      drive_url: draft.type === "drive" ? draft.driveUrl : null,
      status: draft.status,
      created_by: userId,
    })
    .select("*")
    .single();
  if (error) throw fail("Paper save nahi hua", error);
  invalidatePaperCache();
  return data as Paper;
}

export async function updatePaper(
  id: string,
  draft: Omit<PaperDraft, "status"> & { status?: PaperStatus }
): Promise<Paper> {
  const payload: Record<string, unknown> = {
    course: draft.course,
    year: draft.kind === "syllabus" ? null : draft.year,
    semester: draft.semester,
    subject: draft.subject,
    title: draft.title,
    kind: draft.kind,
    type: draft.type,
    storage_path: draft.type === "file" ? draft.storagePath : null,
    drive_url: draft.type === "drive" ? draft.driveUrl : null,
  };
  if (draft.status) payload.status = draft.status;

  const { data, error } = await supabase
    .from("papers")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw fail("Paper update nahi hua", error);
  invalidatePaperCache();
  return data as Paper;
}

export async function setPaperStatus(
  id: string,
  status: PaperStatus
): Promise<void> {
  const { error } = await supabase.from("papers").update({ status }).eq("id", id);
  if (error) throw fail("Status change nahi hua", error);
  invalidatePaperCache();
}

export async function rejectPaper(
  paper: Paper,
  reason: string,
  actorId: string
): Promise<void> {
  const clean = reason.trim();
  if (clean.length < 3) throw new Error("Reason kam se kam 3 characters ka likho");
  const { error } = await supabase
    .from("papers")
    .update({ status: "rejected" })
    .eq("id", paper.id);
  if (error) throw fail("Paper reject nahi hua", error);

  const { error: reasonError } = await supabase
    .from("paper_rejections")
    .insert({ paper_id: paper.id, reason: clean, created_by: actorId });
  if (reasonError) throw fail("Reject reason save nahi hua", reasonError);

  await supabase.from("mod_log").insert({
    actor_id: actorId,
    action: "paper_rejected",
    target_type: "paper",
    target_id: paper.id,
    detail: clean,
  });
  invalidatePaperCache();
}

export async function deletePaperCompletely(paper: Paper): Promise<void> {
  if (paper.storage_path) {
    const { error: storageError } = await supabase.storage
      .from("pyq-files")
      .remove([paper.storage_path]);
    if (storageError) console.warn("PDF cleanup failed", storageError.message);
  }
  const { error } = await supabase.from("papers").delete().eq("id", paper.id);
  if (error) throw fail("Paper delete nahi hua", error);
  invalidatePaperCache();
}

// ------------------------------------------------------------
// storage
// ------------------------------------------------------------

export async function uploadPaperFile(
  file: File,
  input: { course: string; year: number | null; semester: number; subject: string; kind: PaperKind }
): Promise<string> {
  if (!isPdfFile(file)) throw new Error("Sirf PDF file chuno");
  if (file.size > 26_214_400) throw new Error("PDF 25 MB se chhota hona chahiye");

  const folder = [
    slugPart(input.course) || "course",
    input.kind === "pyq" && input.year ? String(input.year) : "syllabus",
    `sem-${input.semester}`,
    slugPart(input.subject) || "subject",
  ].join("/");
  const path = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.pdf`;

  const { error } = await supabase.storage.from("pyq-files").upload(path, file, {
    contentType: "application/pdf",
    upsert: false,
  });
  if (error) throw fail("PDF upload nahi hui", error);
  return path;
}

export async function removeStoredFile(path: string | null): Promise<void> {
  if (!path) return;
  const { error } = await supabase.storage.from("pyq-files").remove([path]);
  if (error) console.warn("Purani PDF cleanup failed", error.message);
}

export async function signedPaperUrl(
  path: string,
  download?: string
): Promise<string> {
  const { data, error } = await supabase.storage
    .from("pyq-files")
    .createSignedUrl(path, 60 * 60, download ? { download } : undefined);
  if (error || !data?.signedUrl) {
    throw fail("PDF link nahi bana", error);
  }
  return data.signedUrl;
}

// ------------------------------------------------------------
// members (admin only in the UI; RLS + profiles_guard enforce it)
// ------------------------------------------------------------

export type MemberRow = {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: "user" | "moderator" | "admin";
  banned: boolean;
  created_at: string;
};

export async function loadMembers(): Promise<MemberRow[]> {
  const { data, error } = await supabase.rpc("list_members");
  if (error) throw fail("Members load nahi hue", error);
  return (data ?? []) as MemberRow[];
}

export async function setMemberRole(
  id: string,
  role: "user" | "moderator" | "admin"
): Promise<void> {
  const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
  if (error) throw fail("Role change nahi hua", error);
}

// ------------------------------------------------------------
// taxonomy (admin)
// ------------------------------------------------------------

export async function addPaperCourse(code: string): Promise<void> {
  const value = code.trim().toUpperCase().slice(0, 20);
  if (value.length < 1) throw new Error("Course ka naam likho");
  const { error } = await supabase
    .from("paper_courses")
    .insert({ code: value, name: value });
  if (error?.code === "23505") throw new Error("Yeh course pehle se hai");
  if (error) throw fail("Course add nahi hua", error);
  invalidatePaperCache();
}

export async function addPaperYear(year: number): Promise<void> {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error("Sahi year daalo, jaise 2027");
  }
  const { error } = await supabase.from("paper_years").insert({ year });
  if (error?.code === "23505") throw new Error("Yeh year pehle se hai");
  if (error) throw fail("Year add nahi hua", error);
  invalidatePaperCache();
}

export async function addPaperSemester(number: number): Promise<void> {
  if (!Number.isInteger(number) || number < 1 || number > 8) {
    throw new Error("Semester 1 se 8 ke beech chuno");
  }
  const { error } = await supabase
    .from("paper_semesters")
    .insert({ number });
  if (error?.code === "23505") throw new Error("Yeh semester pehle se hai");
  if (error) throw fail("Semester add nahi hua", error);
  invalidatePaperCache();
}

export async function addPaperSubject(
  course: string,
  semester: number,
  name: string
): Promise<void> {
  const value = name.trim().slice(0, 80);
  if (value.length < 2) throw new Error("Subject ka naam likho");
  const { error } = await supabase.from("paper_subjects").insert({
    course,
    semester,
    name: value,
  });
  if (error?.code === "23505") throw new Error("Yeh subject pehle se hai");
  if (error) throw fail("Subject add nahi hua", error);
  invalidatePaperCache();
}
