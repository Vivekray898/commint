const HOME_TITLE = "Commint — PYQ aur Syllabus, seedha kholo";

const STATIC_TITLES: Record<string, string> = {
  "/search": "Search - Commint",
  "/guidelines": "Guidelines - Commint",
  "/leaderboard": "Leaderboard - Commint",
  "/staff": "Community team - Commint",
  "/new": "Discussion shuru karo - Commint",
  "/privacy": "Privacy - Commint",
  "/contact": "Contact - Commint",
  "/login": "Login - Commint",
  "/register": "Join karo - Commint",
  "/password-forget": "Password bhool gaye - Commint",
  "/password-reset": "Password reset - Commint",
  "/admin": "Admin - Commint",
  "/admin/papers": "Admin - Papers - Commint",
  "/admin/new": "Admin - Naya paper - Commint",
  "/admin/users": "Admin - Users - Commint",
  "/admin/options": "Admin - Course aur subject - Commint",
  "/moderator": "Moderation queue - Commint",
  "/panel": "Tumhari space - Commint",
  "/panel/submit": "Naya paper submit - Commint",
};

const COURSE_NAMES: Record<string, string> = {
  ba: "BA",
  bsc: "BSc",
  bcom: "BCom",
};

function pretty(value: string): string {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    /* keep the raw segment if it is malformed */
  }
  return decoded
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function semester(value: string | undefined): string | null {
  const match = value?.match(/^sem-(\d+)$/);
  if (!match) return null;
  const number = Number(match[1]);
  return `${number}${number === 1 ? "st" : number === 2 ? "nd" : number === 3 ? "rd" : "th"} Sem`;
}

function libraryTitle(pathname: string, root: "PYQs" | "Syllabus"): string {
  const parts = pathname.split("/").filter(Boolean);
  const course = parts[1] ? COURSE_NAMES[parts[1].toLowerCase()] ?? pretty(parts[1]) : null;
  const tail: string[] = [root];
  if (course) tail.push(course);

  if (root === "PYQs") {
    if (parts[2]) tail.push(parts[2]);
    const sem = semester(parts[3]);
    if (sem) tail.push(sem);
    if (parts[4]) tail.push(pretty(parts[4]));
  } else {
    const sem = semester(parts[2]);
    if (sem) tail.push(sem);
    if (parts[3]) tail.push(pretty(parts[3]));
  }
  return `${tail.join(" - ")} - Commint`;
}

/** One predictable document title for every route. PaperView refines it with the paper name. */
export function pageTitleFor(pathname: string, search = ""): string {
  if (pathname === "/") return HOME_TITLE;
  if (pathname.startsWith("/pyqs")) return libraryTitle(pathname, "PYQs");
  if (pathname.startsWith("/syllabus")) return libraryTitle(pathname, "Syllabus");
  if (pathname.startsWith("/paper/")) return "Paper - Commint";
  if (pathname.startsWith("/admin/") && pathname.endsWith("/edit")) {
    return "Admin - Paper edit - Commint";
  }
  if (pathname.startsWith("/moderator/") && pathname.endsWith("/edit")) {
    return "Moderation - Paper edit - Commint";
  }

  const exact = STATIC_TITLES[pathname];
  if (exact) {
    if (pathname === "/search") {
      const query = new URLSearchParams(search).get("q")?.trim();
      if (query) return `Search: ${query} - Commint`;
    }
    return exact;
  }

  if (pathname.startsWith("/category/")) {
    return `${pretty(pathname.slice("/category/".length))} - Forum - Commint`;
  }
  if (pathname.startsWith("/forum/")) {
    return `${pretty(pathname.slice("/forum/".length))} - Forum - Commint`;
  }
  if (pathname.startsWith("/topic/")) return "Topic - Commint";
  return "Page nahi mila - Commint";
}
