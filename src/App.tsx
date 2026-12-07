import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthProvider";
import Avatar from "./components/Avatar";
import Icon from "./components/Icon";
import ThemeToggle from "./components/ThemeToggle";
import UserMenu from "./components/UserMenu";
import { PageFallback } from "./components/PageLoading";
import { pageTitleFor } from "./lib/pageTitle";
import { supabase } from "./lib/supabase";

const DEFAULT_ANNOUNCEMENT =
  "Naye ho? Pehle community rules padh lo, phir post karo.";

// One setting read for the whole session (and one shared promise so
// StrictMode's double mount cannot fire it twice).
let announcementCache: string | null = null;
let announcementInflight: Promise<string | null> | null = null;

async function loadAnnouncement(): Promise<string | null> {
  if (announcementCache) return announcementCache;
  if (announcementInflight) return announcementInflight;
  announcementInflight = (async () => {
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "announcement")
      .maybeSingle();
    const value = (data?.value as string | undefined) ?? null;
    if (value) announcementCache = value;
    return value;
  })();
  try {
    return await announcementInflight;
  } finally {
    announcementInflight = null;
  }
}

const drawerPrimary = [
  { to: "/", label: "Home", icon: "home" as const },
  { to: "/pyqs", label: "PYQs", icon: "book" as const },
  { to: "/syllabus", label: "Syllabus", icon: "cap" as const },
  { to: "/#forum", label: "Forum", icon: "grid" as const },
  { to: "/search", label: "Search", icon: "search" as const },
];

const drawerCommunity = [
  { to: "/leaderboard", label: "Leaderboard", icon: "spark" as const },
  { to: "/staff", label: "Community team", icon: "users" as const },
  { to: "/guidelines", label: "Guidelines", icon: "book" as const },
  { to: "/contact", label: "Contact & reports", icon: "mail" as const },
];

export default function App() {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [announcement, setAnnouncement] = useState(DEFAULT_ANNOUNCEMENT);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const drawerWasOpen = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { session, profile, signOut } = useAuth();

  const path = location.pathname;

  useEffect(() => {
    document.title = pageTitleFor(path, location.search);
  }, [path, location.search]);

  useEffect(() => {
    let alive = true;
    loadAnnouncement()
      .then((value) => {
        if (alive && value) setAnnouncement(value);
      })
      .catch(() => {
        /* keep the default copy if the settings table is unreachable */
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    if (location.hash) {
      const id = location.hash.slice(1);
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [path, location.hash]);

  useEffect(() => {
    document.body.classList.toggle("is-locked", drawerOpen);
    return () => document.body.classList.remove("is-locked");
  }, [drawerOpen]);

  useEffect(() => {
    if (drawerOpen) {
      const frame = window.requestAnimationFrame(() => drawerCloseRef.current?.focus());
      return () => window.cancelAnimationFrame(frame);
    }
    if (drawerWasOpen.current) menuButtonRef.current?.focus();
    drawerWasOpen.current = drawerOpen;
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const panel = document.querySelector<HTMLElement>(".drawer_panel");
      if (!panel) return;
      const focusable = [
        ...panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        ),
      ].filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const editing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (event.key === "/" && !editing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
    setDrawerOpen(false);
  };

  const forumsActive =
    path.startsWith("/category") ||
    path.startsWith("/forum") ||
    path.startsWith("/topic") ||
    path === "/new";
  const youActive =
    path.startsWith("/panel") ||
    path.startsWith("/admin") ||
    path.startsWith("/moderator");
  const youTo = session ? "/panel" : "/login";
  return (
    <div className="app">
      <a className="skipLink" href="#main">
        Seedha content pe jao
      </a>

          {bannerOpen && (
            <div className="announcement" role="status">
              <div className="container announcement_inner">
                <Icon name="spark" size={16} />
                <span>{announcement}</span>
                <Link to="/guidelines" className="announcement_link">
                  Rules dekho
                </Link>
                <button
                  type="button"
                  className="announcement_close"
                  aria-label="Announcement hatao"
                  onClick={() => setBannerOpen(false)}
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            </div>
          )}

          <header className="siteHeader">
            <div className="container headerInner">
              <Link to="/" className="brand" aria-label="Commint home">
                <span className="brandMark" aria-hidden="true">
                  c<span>/</span>
                </span>
                <span className="brandText">
                  commint<span className="brandDot">.</span>
                </span>
              </Link>

              <nav className="desktopNav" aria-label="Main menu">
                <NavLink
                  to="/pyqs"
                  className={({ isActive }) => (isActive ? "is-active" : "")}
                >
                  PYQs
                </NavLink>
                <NavLink
                  to="/syllabus"
                  className={({ isActive }) => (isActive ? "is-active" : "")}
                >
                  Syllabus
                </NavLink>
                <NavLink
                  to="/#forum"
                  className={() =>
                    forumsActive || (path === "/" && location.hash === "#forum")
                      ? "is-active"
                      : ""
                  }
                >
                  Forum
                </NavLink>
              </nav>

              <div className="headerActions">
                <form className="headerSearch" onSubmit={submitSearch} role="search">
                  <Icon name="search" size={17} />
                  <input
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Paper, subject ya course dhundo"
                    aria-label="Paper, subject ya course search karo"
                  />
                  <kbd>/</kbd>
                </form>

                <ThemeToggle className="headerTheme" />

                {session && profile ? (
                  <UserMenu />
                ) : (
                  <div className="guestActions">
                    <Link to="/login" className="button button--ghost button--sm">
                      Login
                    </Link>
                    <Link to="/register" className="button button--primary button--sm">
                      Join karo
                    </Link>
                  </div>
                )}

                <button
                  ref={menuButtonRef}
                  type="button"
                  className="iconButton mobileOnly"
                  aria-label="Menu kholo"
                  aria-expanded={drawerOpen}
                  onClick={() => setDrawerOpen(true)}
                >
                  <Icon name="menu" size={22} />
                </button>
              </div>
            </div>
          </header>

      <main id="main" className="siteMain">
        <div className="container">
          <Suspense fallback={<PageFallback />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <footer className="siteFooter">
        <div className="container footerGrid">
          <div className="footerBrand">
            <Link to="/" className="brand brand--footer">
              <span className="brandMark" aria-hidden="true">
                c<span>/</span>
              </span>
              <span className="brandText">
                commint<span className="brandDot">.</span>
              </span>
            </Link>
            <p>
              Siliguri aur NBU colleges ke students ke liye simple paper
              library. PYQ aur syllabus, seedha kholo.
            </p>
          </div>

          <div className="footerCol">
            <h2>Library</h2>
            <Link to="/pyqs">PYQs</Link>
            <Link to="/syllabus">Syllabus</Link>
            <Link to="/#forum">Forum</Link>
            <Link to="/new">Discussion shuru karo</Link>
          </div>

          <div className="footerCol">
            <h2>Community</h2>
            <Link to="/guidelines">Guidelines</Link>
            <Link to="/staff">Community team</Link>
            <Link to="/leaderboard">Leaderboard</Link>
            <Link to="/contact">Contact & reports</Link>
          </div>

          <div className="footerCol">
            <h2>Tumhara account</h2>
            <Link to={youTo}>{session ? "Tumhari space" : "Login"}</Link>
            <Link to="/privacy">Privacy</Link>
          </div>
        </div>
        <div className="container footerBottom">
          <span>© 2026 Commint. Students ne students ke liye banaya.</span>
          <span className="footerBottom_note">Padho. Share karo. Cite karo.</span>
        </div>
      </footer>

      <nav className="tabBar" aria-label="Mobile">
        <NavLink
          to="/"
          end
          className={() => (path === "/" ? "is-active" : "")}
        >
          <Icon name="home" size={21} />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/pyqs"
          className={({ isActive }) => (isActive ? "is-active" : "")}
        >
          <Icon name="book" size={21} />
          <span>PYQs</span>
        </NavLink>
        <NavLink
          to="/syllabus"
          className={({ isActive }) => (isActive ? "is-active" : "")}
        >
          <Icon name="cap" size={21} />
          <span>Syllabus</span>
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) => (isActive ? "is-active" : "")}
        >
          <Icon name="search" size={21} />
          <span>Search</span>
        </NavLink>
        <NavLink to={youTo} className={() => (youActive ? "is-active" : "")}>
          <Icon name="user" size={21} />
          <span>Panel</span>
        </NavLink>
      </nav>

      <div className={`drawer${drawerOpen ? " drawer--open" : ""}`} aria-hidden={!drawerOpen}>
        <button
          type="button"
          className="drawer_scrim"
          aria-label="Menu band karo"
          tabIndex={drawerOpen ? 0 : -1}
          onClick={() => setDrawerOpen(false)}
        />
        <aside className="drawer_panel" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="drawer_head">
            <Link to="/" className="brand" onClick={() => setDrawerOpen(false)}>
              <span className="brandMark" aria-hidden="true">
                c<span>/</span>
              </span>
              <span className="brandText">
                commint<span className="brandDot">.</span>
              </span>
            </Link>
            <button
              ref={drawerCloseRef}
              type="button"
              className="iconButton"
              aria-label="Menu band karo"
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name="close" size={22} />
            </button>
          </div>

          <form className="drawer_search" onSubmit={submitSearch} role="search">
            <Icon name="search" size={18} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Paper, subject ya course dhundo"
              aria-label="Paper, subject ya course search karo"
            />
            <button type="submit" className="button button--primary button--sm">
              Dhundo
            </button>
          </form>

          <div className="drawer_auth">
            {session && profile ? (
              <Link
                to="/panel"
                className="drawer_user"
                onClick={() => setDrawerOpen(false)}
              >
                {profile.avatar_url ? (
                  <img className="avatar avatar--40" src={profile.avatar_url} alt="" />
                ) : (
                  <Avatar name={profile.display_name} color="#4f46e5" size={40} />
                )}
                <span>
                  <strong>{profile.display_name}</strong>
                  <small>Tumhari space kholo</small>
                </span>
                <Icon name="arrow-right" size={18} />
              </Link>
            ) : (
              <div className="drawer_authButtons">
                <Link
                  to="/login"
                  className="button button--ghost"
                  onClick={() => setDrawerOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="button button--primary"
                  onClick={() => setDrawerOpen(false)}
                >
                  Google se join karo
                </Link>
              </div>
            )}
          </div>

          <nav className="drawer_links" aria-label="Menu">
            <span className="drawer_label">Main pages</span>
            {drawerPrimary.map((item) => {
              const active =
                item.to === "/#forum"
                  ? path === "/" && location.hash === "#forum"
                  : item.to === "/"
                    ? path === "/" && !location.hash
                    : path === item.to || path.startsWith(`${item.to}/`);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={active ? "is-active" : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setDrawerOpen(false)}
                >
                  <Icon name={item.icon} size={18} /> {item.label}
                </Link>
              );
            })}

            {session && profile && (
              <>
                <span className="drawer_label">Account</span>
                <Link
                  to="/panel"
                  className={path === "/panel" ? "is-active" : undefined}
                  aria-current={path === "/panel" ? "page" : undefined}
                  onClick={() => setDrawerOpen(false)}
                >
                  <Icon name="user" size={18} /> Tumhari space
                </Link>
                <Link
                  to="/new"
                  className={path === "/new" ? "is-active" : undefined}
                  aria-current={path === "/new" ? "page" : undefined}
                  onClick={() => setDrawerOpen(false)}
                >
                  <Icon name="plus" size={18} /> Discussion shuru karo
                </Link>
                {profile.role === "moderator" || profile.role === "admin" ? (
                  <Link
                    to="/moderator"
                    className={path === "/moderator" ? "is-active" : undefined}
                    aria-current={path === "/moderator" ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <Icon name="shield" size={18} /> Moderation queue
                  </Link>
                ) : null}
                {profile.role === "admin" ? (
                  <Link
                    to="/admin"
                    className={path.startsWith("/admin") ? "is-active" : undefined}
                    aria-current={path.startsWith("/admin") ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <Icon name="settings" size={18} /> Admin panel
                  </Link>
                ) : null}
                <button
                  type="button"
                  className="drawer_signout"
                  onClick={() => {
                    setDrawerOpen(false);
                    void signOut().then(() => navigate("/"));
                  }}
                >
                  <Icon name="logout" size={18} /> Logout karo
                </button>
              </>
            )}

            <span className="drawer_label">Community</span>
            {drawerCommunity.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={path === item.to ? "is-active" : undefined}
                aria-current={path === item.to ? "page" : undefined}
                onClick={() => setDrawerOpen(false)}
              >
                <Icon name={item.icon} size={18} /> {item.label}
              </Link>
            ))}
          </nav>

          <div className="drawer_footer">
            <ThemeToggle />
            <Link to="/privacy" onClick={() => setDrawerOpen(false)}>
              Privacy
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
