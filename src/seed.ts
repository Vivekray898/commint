// ============================================================
// commint seed data — student note-sharing community
// Shape mirrors the captured forum index: 4 category blocks,
// 17 forums, topic rows with starter / replies / last poster.
// ============================================================

export type Member = {
  name: string;
  color: string;
  role?: "admin" | "mod";
  since: string;
  posts: number;
};

export type Post = {
  author: Member;
  time: string;
  body: string[];
  likes: number;
};

export type Cover = {
  from: string;
  to: string;
  glyph: string;
  course: string;
  pages: string;
};

export type Topic = {
  id: string;
  title: string;
  prefix?: string;
  tag?: string;
  cover: Cover;
  starter: Member;
  started: string;
  views: number;
  lastTime: string;
  lastShort: string;
  posts: Post[];
};

export type Forum = {
  slug: string;
  name: string;
  description: string;
  postCount?: string;
  visits?: string;
  glyph: string;
  color: string;
  topics: Topic[];
};

export type Category = {
  slug: string;
  name: string;
  forums: Forum[];
};

// ------------------------------------------------------------
// members
// ------------------------------------------------------------

export const members: Record<string, Member> = {
  admin: { name: "Campus Admin", color: "#6a329f", role: "admin", since: "March 2024", posts: 412 },
  arjun: { name: "Arjun Mehta", color: "#62c4aa", since: "April 2024", posts: 186 },
  priya: { name: "Priya Nair", color: "#62c46d", since: "April 2024", posts: 241 },
  riya: { name: "Riya Sharma", color: "#5b9bd5", since: "May 2024", posts: 158 },
  kunal: { name: "Kunal Verma", color: "#e6a23c", since: "June 2024", posts: 97 },
  meera: { name: "Meera Iyer", color: "#b07cc6", since: "June 2024", posts: 134 },
  dev: { name: "Dev Patel", color: "#e06c75", since: "July 2024", posts: 203 },
  sana: { name: "Sana Khan", color: "#56b6c2", since: "August 2024", posts: 76 },
  nina: { name: "Nina Roy", color: "#98c379", since: "September 2024", posts: 64 },
  rahul: { name: "Rahul Menon", color: "#c678dd", since: "October 2024", posts: 119 },
  aisha: { name: "Aisha Fernandes", color: "#61afef", since: "November 2024", posts: 88 },
  tanvi: { name: "Tanvi Gupta", color: "#e5c07b", since: "January 2025", posts: 52 },
};

const P = (author: Member, time: string, body: string | string[], likes = 0): Post => ({
  author,
  time,
  body: typeof body === "string" ? [body] : body,
  likes,
});

// ------------------------------------------------------------
// covers — the gallery card art on the forum view
// ------------------------------------------------------------

const cover = (
  from: string,
  to: string,
  glyph: string,
  course: string,
  pages: string
): Cover => ({ from, to, glyph, course, pages });

// ------------------------------------------------------------
// forum index statistics
// ------------------------------------------------------------

export const siteStats = {
  topics: "9.7k",
  posts: "71.4k",
};

// ------------------------------------------------------------
// categories
// ------------------------------------------------------------

export const categories: Category[] = [
  {
    slug: "notes",
    name: "Notes aur study material",
    forums: [
      {
        slug: "semester-notes",
        name: "Semester ke notes",
        description: "Pura semester, chapter-wise aur subject-wise.",
        postCount: "15.8k",
        glyph: "N",
        color: "#4f46e5",
        topics: [
          {
            id: "t-101",
            title: "Intro to Data Structures — week 1 summary",
            prefix: "CS101",
            cover: cover("#4f46e5", "#7c3aed", "N", "CS101", "14 pages"),
            starter: members.riya,
            started: "3 din pehle",
            views: 1842,
            lastTime: "3 min pehle",
            lastShort: "3 min",
            posts: [
              P(
                members.riya,
                "3 din pehle",
                [
                  "Week 1 covers the abstract data type idea, arrays against linked lists, and the three operations every structure promises: insert, delete, search.",
                  "I wrote the complexity of each operation next to its code so you can compare them in one pass before the tutorial.",
                ],
                24
              ),
              P(
                members.arjun,
                "2 din pehle",
                "The pointer diagram on page 3 cleared up what the lecturer kept sketching on the board. Added the edge case for an empty list.",
                9
              ),
              P(
                members.priya,
                "3 min pehle",
                "Used this for the tutorial and it matched the sheet exactly. The Big-O table at the end is the part you want the night before the exam.",
                15
              ),
            ],
          },
          {
            id: "t-102",
            title: "Organic Chemistry reaction map",
            prefix: "CHEM201",
            cover: cover("#0f766e", "#14b8a6", "C", "CHEM201", "9 pages"),
            starter: members.arjun,
            started: "5 din pehle",
            views: 1207,
            lastTime: "5 ghante pehle",
            lastShort: "5 hr",
            posts: [
              P(
                members.arjun,
                "5 din pehle",
                [
                  "One sheet with every reaction from unit 1 and 2 drawn as a map: alcohol to aldehyde to acid, and the reagents written on each arrow.",
                  "Colour code is simple — red arrows are oxidation, blue are reduction, black is substitution.",
                ],
                31
              ),
              P(members.sana, "4 din pehle", "Printed this and stuck it above the desk. The reagent table alone is worth the download.", 12),
              P(members.meera, "5 ghante pehle", "Missing the Grignard step from unit 3, otherwise complete. Somebody add that arrow.", 6),
            ],
          },
          {
            id: "t-103",
            title: "Microeconomics cheat sheet",
            prefix: "ECON102",
            cover: cover("#b45309", "#f59e0b", "E", "ECON102", "4 pages"),
            starter: members.priya,
            started: "1 hafte pehle",
            views: 2310,
            lastTime: "Yesterday at 07:12 PM",
            lastShort: "1 dy",
            posts: [
              P(
                members.priya,
                "1 hafte pehle",
                [
                  "Demand and supply curves, elasticity formulas, consumer surplus and producer surplus, and the four market structures with their shutdown rules.",
                  "Each formula has one worked number under it so you can see how the substitution goes.",
                ],
                47
              ),
              P(members.kunal, "6 din pehle", "The elasticity midpoint method note is the bit the textbook hides in a footnote. Good catch.", 11),
              P(members.admin, "Yesterday at 07:12 PM", "Pinning this — it has been the most downloaded note this month.", 18),
            ],
          },
          {
            id: "t-104",
            title: "Thermodynamics formulas + worked examples",
            prefix: "PHY203",
            cover: cover("#be123c", "#f43f5e", "P", "PHY203", "22 pages"),
            starter: members.sana,
            started: "4 din pehle",
            views: 964,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(
                members.sana,
                "4 din pehle",
                [
                  "All four laws, the thermodynamic identities, and sixteen worked examples ordered by difficulty.",
                  "Every example names the assumption first, because that is where most of the marks get lost.",
                ],
                19
              ),
              P(members.rahul, "3 din pehle", "Example 11 on entropy change uses a path I had not seen in class. Worth reading twice.", 7),
              P(members.dev, "2 din pehle", "Converted the last four examples to the new marking scheme weightings.", 5),
            ],
          },
          {
            id: "t-105",
            title: "English literature reading list + notes",
            prefix: "ENG101",
            cover: cover("#6d28d9", "#a78bfa", "L", "ENG101", "18 pages"),
            starter: members.nina,
            started: "1 hafte pehle",
            views: 731,
            lastTime: "4 din pehle",
            lastShort: "4 dy",
            posts: [
              P(
                members.nina,
                "1 hafte pehle",
                [
                  "Semester reading list in order, with a one-paragraph summary and three exam-ready quotes for each text.",
                  "Page numbers follow the edition the department issues, so no guessing at the library.",
                ],
                14
              ),
              P(members.aisha, "6 din pehle", "The quote bank sorted by theme saved me in the last essay.", 8),
              P(members.tanvi, "4 din pehle", "Added the character map for the second novel.", 4),
            ],
          },
          {
            id: "t-106",
            title: "DBMS normalisation — 1NF to BCNF with examples",
            prefix: "CS204",
            cover: cover("#0369a1", "#38bdf8", "D", "CS204", "11 pages"),
            starter: members.dev,
            started: "6 din pehle",
            views: 1489,
            lastTime: "8 ghante pehle",
            lastShort: "8 hr",
            posts: [
              P(
                members.dev,
                "6 din pehle",
                [
                  "The same relation taken through 1NF, 2NF, 3NF and BCNF, with the dependency noted at every step instead of only at the end.",
                  "There is a decision table at the back: given a violation, which normal form fixes it.",
                ],
                36
              ),
              P(members.riya, "5 din pehle", "The candidate key identification shortcut on page 6 is the one I could never get from lectures.", 13),
              P(members.kunal, "8 ghante pehle", "Worked the practice set against this and got all six right. Clean.", 9),
            ],
          },
        ],
      },
      {
        slug: "previous-papers",
        name: "Previous Year Question Papers",
        description: "Purane exams ke solved aur unsolved papers.",
        postCount: "25.2k",
        glyph: "P",
        color: "#0f766e",
        topics: [
          {
            id: "t-201",
            title: "CS101 — solved paper, last autumn",
            prefix: "CS101",
            cover: cover("#0f766e", "#14b8a6", "P", "CS101", "8 pages"),
            starter: members.admin,
            started: "2 hafte pehle",
            views: 5402,
            lastTime: "10 ghante pehle",
            lastShort: "10 hr",
            posts: [
              P(
                members.admin,
                "2 hafte pehle",
                [
                  "Autumn semester CS101 final with the full solution set and the marking breakdown per question.",
                  "Short answers carry twelve marks total this year, which is more than the previous two papers.",
                ],
                62
              ),
              P(members.rahul, "12 din pehle", "Question 4b on tree traversal appeared in three of the last five papers. Not a coincidence.", 21),
              P(members.meera, "10 ghante pehle", "The solution for 6c uses a different algorithm than the one in our notes. Both are correct, ours is shorter.", 8),
            ],
          },
          {
            id: "t-202",
            title: "Past 5 years — Engineering Mathematics II",
            prefix: "MATH202",
            cover: cover("#15803d", "#4ade80", "M", "MATH202", "46 pages"),
            starter: members.kunal,
            started: "3 hafte pehle",
            views: 7120,
            lastTime: "Yesterday at 11:40 AM",
            lastShort: "1 dy",
            posts: [
              P(
                members.kunal,
                "3 hafte pehle",
                [
                  "Ten papers, arranged topic wise rather than year wise, so you can drill one topic at a time.",
                  "Fourier and Laplace together carry roughly thirty marks in every paper — that section is at the front.",
                ],
                88
              ),
              P(members.sana, "2 hafte pehle", "Topic-wise arrangement is the correct way to use these. Started with matrices, finished in two days.", 25),
              P(members.priya, "Yesterday at 11:40 AM", "Answer key for the 2023 paper had a sign error on 5a. Corrected copy is in the replies.", 14),
            ],
          },
          {
            id: "t-203",
            title: "CHEM201 mid-sem with answer key",
            prefix: "CHEM201",
            cover: cover("#b45309", "#f59e0b", "C", "CHEM201", "6 pages"),
            starter: members.arjun,
            started: "9 din pehle",
            views: 3311,
            lastTime: "3 din pehle",
            lastShort: "3 dy",
            posts: [
              P(members.arjun, "9 din pehle", "Mid-sem paper plus the answer key the department released after the recheck window closed.", 33),
              P(members.nina, "8 din pehle", "The mechanism question was worth more than the objective section this time.", 10),
              P(members.dev, "3 din pehle", "Structure of the paper has not changed in four semesters. Use it as a mock under time.", 17),
            ],
          },
          {
            id: "t-204",
            title: "ECON102 final — question pattern breakdown",
            prefix: "ECON102",
            cover: cover("#9f1239", "#fb7185", "E", "ECON102", "5 pages"),
            starter: members.priya,
            started: "12 din pehle",
            views: 2874,
            lastTime: "5 din pehle",
            lastShort: "5 dy",
            posts: [
              P(
                members.priya,
                "12 din pehle",
                [
                  "Six years of finals reduced to a pattern: which sections repeat, which questions rotate, and how the marks split between numerical and theory.",
                  "Graph questions have never been under twenty marks in any of the six papers.",
                ],
                41
              ),
              P(members.tanvi, "11 din pehle", "The section split table is the part I keep reopening.", 12),
              P(members.admin, "5 din pehle", "Cross-checked against the department blueprint. It holds.", 9),
            ],
          },
          {
            id: "t-205",
            title: "PHY203 previous year + marking scheme",
            prefix: "PHY203",
            cover: cover("#0e7490", "#22d3ee", "P", "PHY203", "19 pages"),
            starter: members.rahul,
            started: "2 hafte pehle",
            views: 1962,
            lastTime: "6 din pehle",
            lastShort: "6 dy",
            posts: [
              P(members.rahul, "2 hafte pehle", "Three finals with the official marking scheme attached, so you know what each step is worth.", 22),
              P(members.sana, "13 din pehle", "Step marks on the derivation questions are more generous than I assumed. Show every line.", 15),
              P(members.meera, "6 din pehle", "Numerical section had two optional questions last year — check whether that continues.", 6),
            ],
          },
        ],
      },
      {
        slug: "lab-manuals",
        name: "Lab manual aur practical files",
        description: "Viva ke sawaal, readings aur record file format.",
        postCount: "1.1k",
        glyph: "L",
        color: "#7c3aed",
        topics: [
          {
            id: "t-301",
            title: "DBMS lab record — format and viva questions",
            prefix: "CS204",
            cover: cover("#6d28d9", "#a78bfa", "L", "CS204", "12 pages"),
            starter: members.dev,
            started: "8 din pehle",
            views: 1420,
            lastTime: "21 ghante pehle",
            lastShort: "21 hr",
            posts: [
              P(
                members.dev,
                "8 din pehle",
                [
                  "Record file format the lab assistant actually checks: aim, syntax, output screenshot, result, then the viva questions for that experiment.",
                  "Twenty-two viva questions with one-line answers at the back.",
                ],
                27
              ),
              P(members.riya, "7 din pehle", "Screenshot size note matters — they rejected three files last batch for full-page captures.", 11),
              P(members.kunal, "21 ghante pehle", "Question 14 on normal forms came up in my viva exactly as written here.", 8),
            ],
          },
          {
            id: "t-302",
            title: "Physics lab — vernier and screw gauge readings",
            prefix: "PHY203",
            cover: cover("#0369a1", "#38bdf8", "P", "PHY203", "7 pages"),
            starter: members.sana,
            started: "10 din pehle",
            views: 806,
            lastTime: "4 din pehle",
            lastShort: "4 dy",
            posts: [
              P(members.sana, "10 din pehle", "Reading tables for all six experiments with the zero error correction worked into each row.", 16),
              P(members.nina, "9 din pehle", "The least count explanation at the top should be memorised, it is the first viva question every time.", 9),
              P(members.tanvi, "4 din pehle", "Added the error analysis column that was missing from experiment 4.", 5),
            ],
          },
          {
            id: "t-303",
            title: "OS lab manual — shell script exercises",
            prefix: "CS305",
            cover: cover("#b45309", "#f59e0b", "O", "CS305", "15 pages"),
            starter: members.meera,
            started: "6 din pehle",
            views: 1104,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(
                members.meera,
                "6 din pehle",
                "Eleven shell script exercises with the expected output pasted under each, plus the scheduling algorithm simulations for experiment 8 and 9.",
                21
              ),
              P(members.arjun, "5 din pehle", "The round robin script handles a time quantum of zero without hanging. Tested it.", 7),
              P(members.admin, "2 din pehle", "Marked as reference material for the lab assessment.", 10),
            ],
          },
        ],
      },
      {
        slug: "formula-sheets",
        name: "Formula sheet aur cheat sheet",
        description: "Exam se pehle raat ki one-page revision.",
        postCount: "1.6k",
        glyph: "F",
        color: "#be123c",
        topics: [
          {
            id: "t-401",
            title: "Discrete maths — one page formulas",
            prefix: "MATH204",
            cover: cover("#be123c", "#f43f5e", "F", "MATH204", "2 pages"),
            starter: members.rahul,
            started: "5 din pehle",
            views: 2611,
            lastTime: "6 ghante pehle",
            lastShort: "6 hr",
            posts: [
              P(
                members.rahul,
                "5 din pehle",
                [
                  "Combinatorics, recurrence relations, graph properties and logic equivalences on a single printable sheet.",
                  "Print landscape, it fits on one side without shrinking the font.",
                ],
                54
              ),
              P(members.priya, "4 din pehle", "The inclusion-exclusion cases listed separately is what makes this sheet work.", 18),
              P(members.kunal, "6 ghante pehle", "Recurrence characteristic equation steps added as a strip along the bottom.", 12),
            ],
          },
          {
            id: "t-402",
            title: "Engineering Mechanics cheat sheet",
            prefix: "MECH201",
            cover: cover("#15803d", "#4ade80", "M", "MECH201", "3 pages"),
            starter: members.kunal,
            started: "1 hafte pehle",
            views: 1533,
            lastTime: "3 din pehle",
            lastShort: "3 dy",
            posts: [
              P(members.kunal, "1 hafte pehle", "Free body diagram conventions, moment formulas, and the friction results with their validity conditions.", 26),
              P(members.rahul, "6 din pehle", "The sign convention block alone prevents half the mistakes in the numerical section.", 13),
              P(members.meera, "3 din pehle", "Added the centroid table for common shapes.", 7),
            ],
          },
          {
            id: "t-403",
            title: "Statistics formula sheet with when-to-use notes",
            prefix: "STAT201",
            cover: cover("#0e7490", "#22d3ee", "S", "STAT201", "3 pages"),
            starter: members.aisha,
            started: "9 din pehle",
            views: 1287,
            lastTime: "5 din pehle",
            lastShort: "5 dy",
            posts: [
              P(
                members.aisha,
                "9 din pehle",
                "Every formula has a line under it saying which problem type it belongs to — that was the part I kept mixing up in tutorials.",
                31
              ),
              P(members.nina, "8 din pehle", "Hypothesis test selection flowchart on the back is the useful bit.", 14),
              P(members.tanvi, "5 din pehle", "Confidence interval formula for small samples added, it was missing.", 6),
            ],
          },
        ],
      },
      {
        slug: "handwritten",
        name: "Handwritten scans",
        description: "Toppers ke class notes ki scan copy.",
        postCount: "5.3k",
        glyph: "H",
        color: "#4338ca",
        topics: [
          {
            id: "t-501",
            title: "Handwritten DBMS notes — unit 1 and 2",
            prefix: "CS204",
            cover: cover("#4338ca", "#818cf8", "H", "CS204", "38 pages"),
            starter: members.riya,
            started: "2 hafte pehle",
            views: 4102,
            lastTime: "12 ghante pehle",
            lastShort: "12 hr",
            posts: [
              P(
                members.riya,
                "2 hafte pehle",
                [
                  "Scanned at 300 dpi, one page per file plus a combined PDF. Unit 1 is the relational model, unit 2 is SQL and normalisation.",
                  "These are the notes I actually wrote in class, not a rewritten version, so the shorthand matches what the lecturer says.",
                ],
                71
              ),
              P(members.dev, "12 din pehle", "The ER diagram notation key on page 4 explains the symbols the department uses. Nothing else online matches it.", 24),
              P(members.meera, "12 ghante pehle", "Unit 3 scans are ready, posting them this weekend.", 16),
            ],
          },
          {
            id: "t-502",
            title: "Scanned class notes — Linear Algebra",
            prefix: "MATH203",
            cover: cover("#7c3aed", "#c4b5fd", "H", "MATH203", "44 pages"),
            starter: members.meera,
            started: "3 hafte pehle",
            views: 3688,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(members.meera, "3 hafte pehle", "Full unit notes including the proof of the rank-nullity theorem the way it was derived in class.", 58),
              P(members.kunal, "2 hafte pehle", "Page 17 has the eigenvalue worked example with the characteristic polynomial factored step by step.", 19),
              P(members.rahul, "2 din pehle", "Scanned the last two pages at higher resolution, the diagrams were blurry.", 8),
            ],
          },
          {
            id: "t-503",
            title: "Toppers' handwritten notes — Financial Accounting",
            prefix: "ACCT101",
            cover: cover("#9f1239", "#fda4af", "H", "ACCT101", "29 pages"),
            starter: members.tanvi,
            started: "11 din pehle",
            views: 2044,
            lastTime: "7 din pehle",
            lastShort: "7 dy",
            posts: [
              P(members.tanvi, "11 din pehle", "Ledger entries and journal format worked through by hand, which is how the exam expects it.", 33),
              P(members.priya, "10 din pehle", "The rectification of errors section has the three-method table I could not find anywhere else.", 15),
              P(members.aisha, "7 din pehle", "Trial balance format at the end matches the university sheet exactly.", 9),
            ],
          },
        ],
      },
      {
        slug: "video-lectures",
        name: "Video lecture aur playlists",
        description: "Chuni hui playlists aur lecture links.",
        postCount: "2.4k",
        glyph: "V",
        color: "#0891b2",
        topics: [
          {
            id: "t-601",
            title: "Data Structures playlist — full semester link",
            prefix: "CS101",
            cover: cover("#0891b2", "#22d3ee", "V", "CS101", "42 videos"),
            starter: members.arjun,
            started: "2 hafte pehle",
            views: 3901,
            lastTime: "Yesterday at 09:20 PM",
            lastShort: "1 dy",
            posts: [
              P(
                members.arjun,
                "2 hafte pehle",
                [
                  "Forty-two videos mapped to the syllabus units, with timestamps for the parts our lecturer skips.",
                  "Watch unit 3 and 4 together, they are taught separately here but the same example runs across both.",
                ],
                45
              ),
              P(members.riya, "13 din pehle", "The timestamp mapping is what makes this usable. Otherwise it is just a link dump.", 20),
              P(members.admin, "Yesterday at 09:20 PM", "Added to the resource index on the guidelines page.", 11),
            ],
          },
          {
            id: "t-602",
            title: "Calculus revision playlist, 12 videos",
            prefix: "MATH201",
            cover: cover("#15803d", "#86efac", "V", "MATH201", "12 videos"),
            starter: members.sana,
            started: "8 din pehle",
            views: 1755,
            lastTime: "4 din pehle",
            lastShort: "4 dy",
            posts: [
              P(members.sana, "8 din pehle", "Twelve videos, each about twenty minutes, ordered from limits to series. Watch in order or it does not build.", 28),
              P(members.kunal, "7 din pehle", "Video 9 covers the ratio test with three examples, which is more than the lecture gave us.", 10),
              P(members.nina, "4 din pehle", "Watched at 1.5x the week before the exam and it held up.", 7),
            ],
          },
          {
            id: "t-603",
            title: "Operating Systems lectures — recorded series vs campus",
            prefix: "CS305",
            cover: cover("#6d28d9", "#a78bfa", "V", "CS305", "comparison"),
            starter: members.meera,
            started: "6 din pehle",
            views: 1198,
            lastTime: "3 din pehle",
            lastShort: "3 dy",
            posts: [
              P(
                members.meera,
                "6 din pehle",
                "Unit by unit comparison of what the recorded lecture series covers against what our syllabus asks for, so you only watch the parts that count.",
                22
              ),
              P(members.dev, "5 din pehle", "Deadlock unit is deeper in the recorded series than our exam expects. Skip the proof, keep the algorithm.", 9),
              P(members.rahul, "3 din pehle", "Memory management section maps almost exactly. Useful list.", 6),
            ],
          },
        ],
      },
      {
        slug: "summaries",
        name: "Summary aur revision notes",
        description: "Last-day revision ke liye chhote notes.",
        postCount: "1.6k",
        glyph: "S",
        color: "#4f46e5",
        topics: [
          {
            id: "t-701",
            title: "Last-day revision — Operating Systems",
            prefix: "CS305",
            cover: cover("#4f46e5", "#818cf8", "S", "CS305", "8 pages"),
            starter: members.dev,
            started: "5 din pehle",
            views: 2488,
            lastTime: "9 ghante pehle",
            lastShort: "9 hr",
            posts: [
              P(
                members.dev,
                "5 din pehle",
                [
                  "Process management, scheduling, deadlock, memory and file systems — each reduced to one page of what you must be able to reproduce.",
                  "Written to be read in forty minutes the morning of the paper.",
                ],
                49
              ),
              P(members.meera, "4 din pehle", "The scheduling algorithm comparison table on page 5 is the highest-yield part.", 17),
              P(members.tanvi, "9 ghante pehle", "Read it twice this week. Everything except the numerical section came from here.", 12),
            ],
          },
          {
            id: "t-702",
            title: "Macroeconomics unit summary",
            prefix: "ECON204",
            cover: cover("#b45309", "#fbbf24", "S", "ECON204", "6 pages"),
            starter: members.priya,
            started: "1 hafte pehle",
            views: 1320,
            lastTime: "6 din pehle",
            lastShort: "6 dy",
            posts: [
              P(members.priya, "1 hafte pehle", "IS-LM, fiscal and monetary policy, and the inflation-unemployment tradeoff with one diagram each.", 24),
              P(members.aisha, "6 din pehle", "Diagram labels match the ones used in class, which matters more than it should.", 8),
              P(members.kunal, "6 din pehle", "Added the open economy extension as a seventh page.", 5),
            ],
          },
          {
            id: "t-703",
            title: "Software Engineering — condensed notes",
            prefix: "CS210",
            cover: cover("#0f766e", "#5eead4", "S", "CS210", "10 pages"),
            starter: members.rahul,
            started: "9 din pehle",
            views: 1644,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(members.rahul, "9 din pehle", "Process models, requirement types, testing levels and estimation, with the pros-cons tables the exam asks for.", 30),
              P(members.arjun, "8 din pehle", "COCOMO steps are shown with a real number instead of only the formula.", 11),
              P(members.sana, "2 din pehle", "The agile-versus-waterfall comparison is phrased exactly like the answer key.", 9),
            ],
          },
        ],
      },
      {
        slug: "foreign-author",
        name: "Foreign author ke extracts",
        description: "Chapter extracts aur reference material.",
        postCount: "3.2k",
        glyph: "X",
        color: "#334155",
        topics: [
          {
            id: "t-801",
            title: "CLRS chapter 17 extract — amortized analysis",
            prefix: "CS101",
            cover: cover("#334155", "#94a3b8", "X", "CS101", "26 pages"),
            starter: members.admin,
            started: "3 hafte pehle",
            views: 4405,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(
                members.admin,
                "3 hafte pehle",
                "Chapter 17 extract for reference only — the syllabus follows it for the aggregate analysis section. Keep it beside the lecture notes, not instead of them.",
                55
              ),
              P(members.riya, "16 din pehle", "The banker's method example is clearer here than in any Indian author edition I checked.", 21),
              P(members.meera, "2 din pehle", "Pages 452 to 458 are the only part that maps to our exam. The rest is background.", 13),
            ],
          },
          {
            id: "t-802",
            title: "Schaum's series — signals and systems",
            prefix: "EC201",
            cover: cover("#0e7490", "#67e8f9", "X", "EC201", "34 pages"),
            starter: members.aisha,
            started: "2 hafte pehle",
            views: 2977,
            lastTime: "5 din pehle",
            lastShort: "5 dy",
            posts: [
              P(members.aisha, "2 hafte pehle", "Solved problems on Fourier and Laplace with every intermediate step shown. Nothing is skipped.", 37),
              P(members.rahul, "12 din pehle", "Problem 7.14 uses the time-shifting property in a way that shows up in our paper often.", 14),
              P(members.sana, "5 din pehle", "Printed the convolution section, the graphical method finally made sense.", 10),
            ],
          },
          {
            id: "t-803",
            title: "Galvin OS chapters 1 to 3 extracted",
            prefix: "CS305",
            cover: cover("#1e293b", "#64748b", "X", "CS305", "52 pages"),
            starter: members.meera,
            started: "10 din pehle",
            views: 3120,
            lastTime: "4 din pehle",
            lastShort: "4 dy",
            posts: [
              P(members.meera, "10 din pehle", "System structures, process and threads, and CPU scheduling — the three chapters our syllabus pulls from.", 42),
              P(members.dev, "9 din pehle", "The thread models diagrams on pages 118 to 124 are worth the download alone.", 18),
              P(members.kunal, "4 din pehle", "Shortest-job-first proof on page 156 matches what the lecturer derived.", 8),
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "syllabus",
    name: "Syllabus aur timetable",
    forums: [
      {
        slug: "course-outlines",
        name: "Course outline",
        description: "Har course ka semester-wise syllabus.",
        postCount: "5.7k",
        glyph: "O",
        color: "#4f46e5",
        topics: [
          {
            id: "t-901",
            title: "Semester 4 course outline — B.Sc CS",
            prefix: "official",
            cover: cover("#4f46e5", "#7c3aed", "O", "B.SC CS", "16 pages"),
            starter: members.admin,
            started: "1 mahine pehle",
            views: 8940,
            lastTime: "21 ghante pehle",
            lastShort: "21 hr",
            posts: [
              P(
                members.admin,
                "1 mahine pehle",
                [
                  "Semester 4 outline with unit weightage, recommended books, and the internal assessment split for each course.",
                  "Course codes match the registration portal — check them before you pick electives.",
                ],
                96
              ),
              P(members.riya, "3 hafte pehle", "Unit weightage column is the part that should be printed and taped to the desk.", 34),
              P(members.priya, "21 ghante pehle", "Updated with the two elective courses added this week.", 21),
            ],
          },
          {
            id: "t-902",
            title: "Elective group options for summer term",
            prefix: "advice",
            cover: cover("#0f766e", "#2dd4bf", "O", "ELECTIVES", "5 pages"),
            starter: members.meera,
            started: "12 din pehle",
            views: 2260,
            lastTime: "3 din pehle",
            lastShort: "3 dy",
            posts: [
              P(
                members.meera,
                "12 din pehle",
                "Each elective group listed with its prerequisite, the load it adds, and which one people regret taking when the project season hits.",
                38
              ),
              P(members.kunal, "11 din pehle", "Group B has no lab, which nobody mentions until week six.", 16),
              P(members.admin, "3 din pehle", "Group C prerequisites were relaxed this term. Outline updated.", 12),
            ],
          },
          {
            id: "t-903",
            title: "Syllabus change — CS204 from next semester",
            prefix: "official",
            cover: cover("#be123c", "#fb7185", "O", "CS204", "4 pages"),
            starter: members.admin,
            started: "6 din pehle",
            views: 3410,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(members.admin, "6 din pehle", "Unit 4 drops the file organisation section and adds transaction concurrency control. Old notes for unit 4 are no longer enough.", 44),
              P(members.dev, "5 din pehle", "The reading list changed too — chapter 16 is now required, it was optional before.", 19),
              P(members.riya, "2 din pehle", "Will upload a mapping of old unit 4 pages that still apply.", 14),
            ],
          },
        ],
      },
      {
        slug: "exam-timetables",
        name: "Exam timetable",
        description: "Exam dates aur seating plan.",
        postCount: "1.9k",
        glyph: "T",
        color: "#b45309",
        topics: [
          {
            id: "t-1001",
            title: "Exam timetable — spring 2027",
            prefix: "official",
            cover: cover("#b45309", "#f59e0b", "T", "SPRING 27", "3 pages"),
            starter: members.admin,
            started: "9 din pehle",
            views: 12480,
            lastTime: "6 ghante pehle",
            lastShort: "6 hr",
            posts: [
              P(
                members.admin,
                "9 din pehle",
                [
                  "Spring 2027 final timetable for all departments, with the gap days marked.",
                  "Two papers fall on the same morning for the CS and EC groups — the department says a clash list will be published next week.",
                ],
                118
              ),
              P(members.rahul, "8 din pehle", "Seating plan came out for the centre on the north campus. Row assignments are by roll number ranges.", 41),
              P(members.tanvi, "6 ghante pehle", "Clash list published. If your roll number ends in 4 or 9 check it now.", 37),
            ],
          },
          {
            id: "t-1002",
            title: "Mid-sem schedule — all departments",
            prefix: "official",
            cover: cover("#9f1239", "#fda4af", "T", "MID-SEM", "2 pages"),
            starter: members.admin,
            started: "3 hafte pehle",
            views: 6702,
            lastTime: "5 din pehle",
            lastShort: "5 dy",
            posts: [
              P(members.admin, "3 hafte pehle", "Mid-semester schedule in one table. Papers are ninety minutes, forty marks, no choice between sections.", 67),
              P(members.priya, "2 hafte pehle", "ECON papers are all in the afternoon block, which the timetable never made clear before.", 22),
              P(members.meera, "5 din pehle", "Practical mid-sems moved to the following week. Updated in the table.", 15),
            ],
          },
          {
            id: "t-1003",
            title: "Practical exam slots and venue",
            prefix: "official",
            cover: cover("#0891b2", "#67e8f9", "T", "PRACTICAL", "4 pages"),
            starter: members.admin,
            started: "2 hafte pehle",
            views: 4188,
            lastTime: "4 din pehle",
            lastShort: "4 dy",
            posts: [
              P(members.admin, "2 hafte pehle", "Practical slots by roll number range, with lab venue and the batch timing each group must follow.", 52),
              P(members.dev, "12 din pehle", "Batch 3 has only forty minutes per candidate. Plan the experiment before you sit down.", 26),
              P(members.sana, "4 din pehle", "Venue changed for the physics practicals — now block C, not block A.", 18),
            ],
          },
        ],
      },
      {
        slug: "circulars",
        name: "University circulars",
        description: "Official notice, date sheet aur circular.",
        postCount: "1.1k",
        glyph: "U",
        color: "#334155",
        topics: [
          {
            id: "t-1101",
            title: "Library hours extended during exams",
            prefix: "official",
            cover: cover("#334155", "#94a3b8", "U", "LIBRARY", "1 page"),
            starter: members.admin,
            started: "7 din pehle",
            views: 3802,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(members.admin, "7 din pehle", "Reading room stays open until midnight from the first day of finals until the last. Two extra counters at the issue desk.", 48),
              P(members.nina, "6 din pehle", "Midnight slot needs a college ID after 10 PM. Entrance on the west gate only.", 23),
              P(members.aisha, "2 din pehle", "Extended hours now run through the practical week as well.", 11),
            ],
          },
          {
            id: "t-1102",
            title: "Assignment submission window",
            prefix: "official",
            cover: cover("#4338ca", "#a5b4fc", "U", "ASSIGNMENT", "2 pages"),
            starter: members.admin,
            started: "10 din pehle",
            views: 2914,
            lastTime: "6 din pehle",
            lastShort: "6 dy",
            posts: [
              P(members.admin, "10 din pehle", "Submission window opens Monday and closes Friday at 5 PM. Hard copy to the department office, soft copy to the portal.", 39),
              P(members.kunal, "9 din pehle", "Late submissions need the signed form from the office, the portal rejects them automatically.", 17),
              P(members.meera, "6 din pehle", "Portal accepts PDF only, under ten megabytes.", 9),
            ],
          },
          {
            id: "t-1103",
            title: "Hostel and mess timings — winter",
            prefix: "official",
            cover: cover("#0f766e", "#5eead4", "U", "HOSTEL", "1 page"),
            starter: members.admin,
            started: "2 hafte pehle",
            views: 2470,
            lastTime: "8 din pehle",
            lastShort: "8 dy",
            posts: [
              P(members.admin, "2 hafte pehle", "Winter timings: breakfast 7:30, lunch 13:00, dinner 19:30. Gate closes at 22:00, late entry needs the warden's note.", 31),
              P(members.tanvi, "12 din pehle", "Sunday dinner moves to 20:00, which the notice does not say clearly.", 14),
              P(members.rahul, "8 din pehle", "Mess fee deadline for the winter term is the 10th.", 7),
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "resources",
    name: "Campus resources aur requests",
    forums: [
      {
        slug: "requests",
        name: "Book ya PDF request karo",
        description: "Book, paper ya solution set maango.",
        postCount: "2.1k",
        glyph: "R",
        color: "#be123c",
        topics: [
          {
            id: "t-1201",
            title: "Request: Intro to Algorithms textbook PDF",
            prefix: "request",
            cover: cover("#be123c", "#fb7185", "R", "REQUEST", "open"),
            starter: members.kunal,
            started: "4 din pehle",
            views: 986,
            lastTime: "8 ghante pehle",
            lastShort: "8 hr",
            posts: [
              P(members.kunal, "4 din pehle", "Looking for the Cormen solutions manual, chapters 1 to 17. The library copy is out until next month.", 12),
              P(members.riya, "3 din pehle", "Have the third edition chapter extracts. Uploading to the semester notes thread rather than here.", 9),
              P(members.admin, "8 ghante pehle", "Chapter extracts are up. Full manual stays out for copyright reasons.", 15),
            ],
          },
          {
            id: "t-1202",
            title: "Request: Engineering Maths II solutions",
            prefix: "request",
            cover: cover("#b45309", "#fbbf24", "R", "REQUEST", "open"),
            starter: members.sana,
            started: "6 din pehle",
            views: 1142,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(members.sana, "6 din pehle", "Need worked solutions for the past five years of MATH202, especially the Fourier section.", 14),
              P(members.kunal, "5 din pehle", "Partially covered by the past papers thread. Page 12 onward has the answers.", 8),
              P(members.meera, "2 din pehle", "Answered there. Marking this resolved.", 6),
            ],
          },
          {
            id: "t-1203",
            title: "Request: previous year lab records",
            prefix: "request",
            cover: cover("#4338ca", "#a5b4fc", "R", "REQUEST", "open"),
            starter: members.tanvi,
            started: "11 din pehle",
            views: 764,
            lastTime: "5 din pehle",
            lastShort: "5 dy",
            posts: [
              P(members.tanvi, "11 din pehle", "Sample records for the physics practicals — mostly to see the format, not to copy the readings.", 11),
              P(members.nina, "10 din pehle", "Format samples are in the lab manuals thread. Readings must be your own, the viva checks that.", 13),
              P(members.admin, "5 din pehle", "Correct — use the samples for format only. Practical marks depend on the viva.", 9),
            ],
          },
        ],
      },
      {
        slug: "shared-drives",
        name: "Shared Drive aur links",
        description: "Drive links, playlists aur repositories.",
        postCount: "3.4k",
        glyph: "D",
        color: "#15803d",
        topics: [
          {
            id: "t-1301",
            title: "Shared drive — past year question papers",
            prefix: "official",
            cover: cover("#15803d", "#4ade80", "D", "SHARED", "591 files"),
            starter: members.admin,
            started: "2 mahine pehle",
            views: 15320,
            lastTime: "6 ghante pehle",
            lastShort: "6 hr",
            posts: [
              P(
                members.admin,
                "2 mahine pehle",
                [
                  "The main drive: every department, every semester, papers and answer keys where the department released them.",
                  "Folder naming is department-semester-year. If something is missing, post in the request forum with the course code.",
                ],
                141
              ),
              P(members.rahul, "6 hafte pehle", "The 2024 answer keys folder was empty until this week. Now filled.", 47),
              P(members.priya, "6 ghante pehle", "Added the ECON 2023 to 2026 papers with marking schemes.", 33),
            ],
          },
          {
            id: "t-1302",
            title: "Drive link — department seminar slides",
            prefix: "resource",
            cover: cover("#0891b2", "#67e8f9", "D", "SHARED", "210 files"),
            starter: members.meera,
            started: "3 hafte pehle",
            views: 5608,
            lastTime: "3 din pehle",
            lastShort: "3 dy",
            posts: [
              P(members.meera, "3 hafte pehle", "Seminar and guest lecture slides from the last two years, sorted by speaker and date.", 62),
              P(members.arjun, "2 hafte pehle", "The distributed systems seminar deck has the figures missing from our notes.", 24),
              P(members.dev, "3 din pehle", "Two more decks added from the industry visit.", 12),
            ],
          },
          {
            id: "t-1303",
            title: "Repository — lab code and outputs",
            prefix: "resource",
            cover: cover("#0f766e", "#2dd4bf", "D", "SHARED", "88 files"),
            starter: members.dev,
            started: "16 din pehle",
            views: 4211,
            lastTime: "Yesterday at 04:55 PM",
            lastShort: "1 dy",
            posts: [
              P(members.dev, "16 din pehle", "Reference implementations for the DBMS and OS lab experiments, with the expected output pasted in each README.", 57),
              P(members.meera, "14 din pehle", "Read the README before running experiment 9, the sample input file has to sit next to the script.", 21),
              P(members.kunal, "Yesterday at 04:55 PM", "Added the shell script set for the OS lab.", 14),
            ],
          },
        ],
      },
      {
        slug: "templates",
        name: "Templates aur project kits",
        description: "Report template, LaTeX aur project starter code.",
        postCount: "940",
        glyph: "K",
        color: "#6d28d9",
        topics: [
          {
            id: "t-1401",
            title: "LaTeX report template for labs",
            prefix: "template",
            cover: cover("#6d28d9", "#c4b5fd", "K", "TEMPLATE", "6 pages"),
            starter: members.dev,
            started: "2 hafte pehle",
            views: 3402,
            lastTime: "2 din pehle",
            lastShort: "2 dy",
            posts: [
              P(
                members.dev,
                "2 hafte pehle",
                "University format in LaTeX: title page, index, experiment headings with the right numbering, and the result block at the end of each.",
                46
              ),
              P(members.riya, "12 din pehle", "Compiles on Overleaf with no packages beyond the standard set.", 19),
              P(members.tanvi, "2 din pehle", "Added the viva question table environment.", 11),
            ],
          },
          {
            id: "t-1402",
            title: "Project report template — university format",
            prefix: "template",
            cover: cover("#4338ca", "#818cf8", "K", "TEMPLATE", "12 pages"),
            starter: members.admin,
            started: "3 hafte pehle",
            views: 4877,
            lastTime: "4 din pehle",
            lastShort: "4 dy",
            posts: [
              P(members.admin, "3 hafte pehle", "The official final year report template: certificate page, abstract, chapter numbering, figure captions, and the reference style the department enforces.", 83),
              P(members.rahul, "2 hafte pehle", "Figure caption position is below the figure, not above. That is marked.", 28),
              P(members.meera, "4 din pehle", "Reference style updated to the 2026 version.", 17),
            ],
          },
          {
            id: "t-1403",
            title: "PPT template for seminar and viva",
            prefix: "template",
            cover: cover("#0e7490", "#22d3ee", "K", "TEMPLATE", "18 slides"),
            starter: members.aisha,
            started: "9 din pehle",
            views: 2688,
            lastTime: "6 din pehle",
            lastShort: "6 dy",
            posts: [
              P(members.aisha, "9 din pehle", "Clean slide set with the department title slide, section dividers, and a figure layout that does not crowd the text.", 35),
              P(members.nina, "8 din pehle", "Sixteen slides for a fifteen minute seminar is the right count. This template enforces it.", 16),
              P(members.kunal, "6 din pehle", "Added a dark variant for projector rooms with bad lighting.", 10),
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "support",
    name: "Commint support",
    forums: [
      {
        slug: "posting-tutorial",
        name: "Posting tutorial / Notes kaise share karo",
        description: "Pehli baar post kar rahe ho? Yeh pehle padho.",
        postCount: "4 posts",
        glyph: "?",
        color: "#6a329f",
        topics: [
          {
            id: "t-1501",
            title: "How to share notes — format and naming",
            prefix: "tutorial",
            cover: cover("#6a329f", "#a855f7", "?", "TUTORIAL", "3 pages"),
            starter: members.admin,
            started: "2 mahine pehle",
            views: 9820,
            lastTime: "1 hafte pehle",
            lastShort: "1 wk",
            posts: [
              P(
                members.admin,
                "2 mahine pehle",
                [
                  "Name the file with the course code, unit, and topic: CS204_unit2_normalisation.pdf. Posts with untitled attachments get moved to a temp folder.",
                  "Write one line about what the note covers and one line about what it does not. That is the whole format.",
                ],
                74
              ),
              P(members.riya, "6 hafte pehle", "The naming rule is why search works here at all. Worth following strictly.", 29),
              P(members.admin, "1 hafte pehle", "Added the cover image rule: first page crop, not a random screenshot.", 21),
            ],
          },
          {
            id: "t-1502",
            title: "How to attach a PDF and set a cover",
            prefix: "tutorial",
            cover: cover("#7c3aed", "#c4b5fd", "?", "TUTORIAL", "2 pages"),
            starter: members.admin,
            started: "10 hafte pehle",
            views: 6140,
            lastTime: "3 hafte pehle",
            lastShort: "3 wk",
            posts: [
              P(members.admin, "10 hafte pehle", "Attach from the paperclip icon, then pick the cover in the gallery settings. Covers are cropped to three by four, so upload accordingly.", 52),
              P(members.dev, "9 hafte pehle", "PDFs over twenty megabytes get split automatically. Keep each file under that to avoid the split.", 23),
              P(members.meera, "3 hafte pehle", "Cover rule explained clearly. Half the gallery used to be phone screenshots.", 14),
            ],
          },
        ],
      },
      {
        slug: "report",
        name: "Report / Copyright / Takedown",
        description: "Galat note, copyright claim ya kharab link report karo.",
        visits: "21,819",
        glyph: "!",
        color: "#c53030",
        topics: [
          {
            id: "t-1601",
            title: "Report a wrong or missing note",
            prefix: "report",
            cover: cover("#c53030", "#f87171", "!", "REPORT", "open"),
            starter: members.admin,
            started: "2 mahine pehle",
            views: 7211,
            lastTime: "2 hafte pehle",
            lastShort: "2 wk",
            posts: [
              P(members.admin, "2 mahine pehle", "Post the topic link, what is wrong, and the correct version if you have it. Reports with a link are handled within a day.", 58),
              P(members.kunal, "6 hafte pehle", "Reported a wrong answer key on a maths paper. Fixed the same evening.", 24),
              P(members.riya, "2 hafte pehle", "Missing units get flagged the same way. Do not double post, it slows the queue.", 16),
            ],
          },
          {
            id: "t-1602",
            title: "Copyright and takedown requests",
            prefix: "report",
            cover: cover("#9f1239", "#fda4af", "!", "REPORT", "open"),
            starter: members.admin,
            started: "2 mahine pehle",
            views: 5402,
            lastTime: "1 mahine pehle",
            lastShort: "1 mo",
            posts: [
              P(members.admin, "2 mahine pehle", "Rights holders: send the work, the link, and a contact address. Content comes down while the claim is checked, not after.", 47),
              P(members.admin, "5 hafte pehle", "Textbook chapter extracts stay within fair-use reference limits. Full book uploads are removed on sight.", 31),
              P(members.admin, "1 mahine pehle", "Two claims processed this month, both with the material removed inside twenty-four hours.", 19),
            ],
          },
        ],
      },
      {
        slug: "campus-app",
        name: "Commint app",
        description: "Commint app ka official link. Sab trending ek jagah.",
        visits: "258,127",
        glyph: "A",
        color: "#28a745",
        topics: [
          {
            id: "t-1701",
            title: "Commint App — download and features",
            prefix: "app",
            cover: cover("#28a745", "#86efac", "A", "APP", "android"),
            starter: members.admin,
            started: "3 mahine pehle",
            views: 18940,
            lastTime: "4 din pehle",
            lastShort: "4 dy",
            posts: [
              P(
                members.admin,
                "3 mahine pehle",
                [
                  "Android build with offline notes, download queue, and push alerts when a course you follow gets a new upload.",
                  "Same account as the site — no separate registration.",
                ],
                126
              ),
              P(members.tanvi, "2 mahine pehle", "Offline folder works on the bus. That is the whole reason it stays installed.", 44),
              P(members.meera, "4 din pehle", "Push alerts for followed course codes landed in the last update.", 28),
            ],
          },
          {
            id: "t-1702",
            title: "App-only extras: offline notes",
            prefix: "app",
            cover: cover("#16a34a", "#bbf7d0", "A", "APP", "android"),
            starter: members.admin,
            started: "2 mahine pehle",
            views: 8402,
            lastTime: "3 hafte pehle",
            lastShort: "3 wk",
            posts: [
              P(members.admin, "2 mahine pehle", "Downloads keep the original PDF plus a text index, so search works without a connection. Storage use is about four megabytes per hundred pages.", 63),
              P(members.dev, "6 hafte pehle", "The text index is the difference — it finds phrases inside scans that a plain file search cannot.", 27),
              P(members.aisha, "3 hafte pehle", "Clearing the cache does not remove downloaded notes. Tested.", 15),
            ],
          },
        ],
      },
    ],
  },
];

// ------------------------------------------------------------
// derived helpers
// ------------------------------------------------------------

export const forums: Forum[] = categories.flatMap((c) => c.forums);

export function findCategory(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export function findForum(slug: string): { category: Category; forum: Forum } | undefined {
  for (const category of categories) {
    const forum = category.forums.find((f) => f.slug === slug);
    if (forum) return { category, forum };
  }
  return undefined;
}

export function findTopic(id: string): { category: Category; forum: Forum; topic: Topic } | undefined {
  for (const category of categories) {
    for (const forum of category.forums) {
      const topic = forum.topics.find((t) => t.id === id);
      if (topic) return { category, forum, topic };
    }
  }
  return undefined;
}

export function fmtCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

// ------------------------------------------------------------
// chrome content — nav, static pages
// ------------------------------------------------------------

export const browseNav = [
  { label: "Forums", to: "/" },
  { label: "Guidelines", to: "/guidelines" },
  { label: "Staff", to: "/staff" },
  { label: "Leaderboard", to: "/leaderboard" },
];

export const primaryNav = [
  { label: "Browse", to: "/", children: browseNav },
  { label: "Notes & Material", to: "/forum/semester-notes" },
  { label: "Syllabus & Time", to: "/forum/course-outlines" },
  { label: "Resources", to: "/forum/shared-drives" },
  {
    label: "Activity",
    to: "/discover",
    children: [
      { label: "All Activity", to: "/discover" },
      { label: "Search", to: "/search" },
    ],
  },
];

export const searchFilters = [
  "Everywhere",
  "Notes",
  "Topics",
  "Pages",
  "Courses",
  "Members",
];

export const guidelines = [
  "Notes sahi course code ke andar post karo. CS204 ka note notes forum mein daala to move hoga, delete nahi.",
  "Attachment ka naam course_code_unit_topic.pdf rakho. Bina naam ki file temp folder mein ek hafta padi rehti hai.",
  "Ek line likho note kis cheez ka hai, ek line likho kya missing hai.",
  "Reading lists aur summaries apni likho. Chapter extracts reference limit ke andar rakho.",
  "Requests request forum mein daalo. Kisi aur ke topic ke andar mat maango.",
  "Galat answer key ko link ke saath report karo. Link wali report ek din mein handle hoti hai.",
  "Upload mein personal details nahi — roll number, phone number, address hata diye jaate hain.",
];

export const staff: { member: Member; position: string; scope: string }[] = [
  { member: members.admin, position: "Administrator", scope: "Site, uploads, circulars" },
  { member: members.riya, position: "Moderator", scope: "Notes aur study material" },
  { member: members.dev, position: "Moderator", scope: "Lab manual, repositories" },
  { member: members.priya, position: "Moderator", scope: "Syllabus aur timetable" },
  { member: members.rahul, position: "Curator", scope: "Purane papers ka archive" },
];

export const leaderboard: { member: Member; notes: number; helpful: number; streak: string }[] = [
  { member: members.admin, notes: 148, helpful: 1204, streak: "41 hafte" },
  { member: members.riya, notes: 96, helpful: 878, streak: "28 hafte" },
  { member: members.dev, notes: 84, helpful: 742, streak: "22 hafte" },
  { member: members.priya, notes: 79, helpful: 690, streak: "19 hafte" },
  { member: members.kunal, notes: 61, helpful: 511, streak: "14 hafte" },
  { member: members.meera, notes: 58, helpful: 474, streak: "12 hafte" },
  { member: members.rahul, notes: 52, helpful: 436, streak: "11 hafte" },
  { member: members.sana, notes: 44, helpful: 352, streak: "9 hafte" },
];

export const activity: { member: Member; verb: string; target: string; targetId: string; time: string }[] = [
  { member: members.priya, verb: "ne reply diya —", target: "Exam timetable — spring 2027", targetId: "t-1001", time: "6 ghante pehle" },
  { member: members.priya, verb: "ne notes upload kiye —", target: "Shared drive — past year question papers", targetId: "t-1301", time: "6 ghante pehle" },
  { member: members.meera, verb: "ne reply diya —", target: "Intro to Data Structures — week 1 summary", targetId: "t-101", time: "3 min pehle" },
  { member: members.tanvi, verb: "ne reply diya —", target: "Exam timetable — spring 2027", targetId: "t-1001", time: "6 ghante pehle" },
  { member: members.kunal, verb: "ne reply diya —", target: "DBMS normalisation — 1NF to BCNF with examples", targetId: "t-106", time: "8 ghante pehle" },
  { member: members.rahul, verb: "ne reply diya —", target: "CS101 — solved paper, last autumn", targetId: "t-201", time: "10 ghante pehle" },
  { member: members.riya, verb: "ne reply diya —", target: "DBMS normalisation — 1NF to BCNF with examples", targetId: "t-106", time: "5 din pehle" },
  { member: members.meera, verb: "ne shuru kiya —", target: "Handwritten DBMS notes — unit 1 and 2", targetId: "t-501", time: "12 ghante pehle" },
  { member: members.dev, verb: "ne reply diya —", target: "Handwritten DBMS notes — unit 1 and 2", targetId: "t-501", time: "12 ghante pehle" },
  { member: members.admin, verb: "ne update kiya —", target: "Semester 4 course outline — B.Sc CS", targetId: "t-901", time: "21 ghante pehle" },
];

export const footerLinks = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Contact Us", to: "/contact" },
  { label: "Copyright / DMCA", to: "/forum/report" },
  { label: "Community Guidelines", to: "/guidelines" },
];
