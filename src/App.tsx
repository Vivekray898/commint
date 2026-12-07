import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthProvider";
import Avatar from "./components/Avatar";
import Icon from "./components/Icon";
import ThemeToggle from "./components/ThemeToggle";
import UserMenu from "./components/UserMenu";
import { PageFallback } from "./components/PageLoading";
import { supabase } from "./lib/supabase";
import { categories } from "./seed";

const DEFAULT_ANNOUNCEMENT =
  "New here? Read the community guidelines before your first post.";

const secondaryLinks = [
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
  const { session, profile } = useAuth();

  const path = location.pathname;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await supabase
          .from("site_settings")
          .select("value")
          .eq("key", "announcement")
          .maybeSingle();
        if (alive && data?.value) setAnnouncement(data.value);
      } catch {
        /* keep the default copy if the settings table is unreachable */
      }
    })();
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
    path === "/" ||
    path.startsWith("/category") ||
    path.startsWith("/forum") ||
    path.startsWith("/topic") ||
    path === "/new";
  const activityActive = path.startsWith("/discover") || path.startsWith("/search");
  const youActive = path.startsWith("/panel");
  const youTo = session ? "/panel" : "/login";
  const browseActive = path === "/" && location.hash === "#browse";

  return (
    <div className="app">
      <a className="skipLink" href="#main">
        Skip to content
      </a>

      {bannerOpen && (
        <div className="announcement" role="status">
          <div className="container announcement_inner">
            <Icon name="spark" size={16} />
            <span>{announcement}</span>
            <Link to="/guidelines" className="announcement_link">
              Read the guidelines
            </Link>
            <button
              type="button"
              className="announcement_close"
              aria-label="Dismiss announcement"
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

          <nav className="desktopNav" aria-label="Primary">
            <NavLink to="/" className={() => (forumsActive ? "is-active" : "")} end>
              Forums
            </NavLink>
            <NavLink
              to="/discover"
              className={() => (activityActive ? "is-active" : "")}
            >
              Activity
            </NavLink>
            <NavLink
              to="/leaderboard"
              className={({ isActive }) => (isActive ? "is-active" : "")}
            >
              Top members
            </NavLink>
            <NavLink
              to="/guidelines"
              className={({ isActive }) => (isActive ? "is-active" : "")}
            >
              Guidelines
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
                placeholder="Search notes, courses, questions"
                aria-label="Search the community"
              />
              <kbd>/</kbd>
            </form>

            <ThemeToggle className="headerTheme" />

            {session && profile ? (
              <UserMenu />
            ) : (
              <div className="guestActions">
                <Link to="/login" className="button button--ghost button--sm">
                  Log in
                </Link>
                <Link to="/register" className="button button--primary button--sm">
                  Join
                </Link>
              </div>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              className="iconButton mobileOnly"
              aria-label="Open menu"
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
              A student-run commons for notes, exam prep, and the questions that
              don&apos;t fit in a lecture hall.
            </p>
          </div>

          <div className="footerCol">
            <h2>Explore</h2>
            <Link to="/">All forums</Link>
            <Link to="/discover">Recent activity</Link>
            <Link to="/search">Search</Link>
            <Link to="/new">Start a discussion</Link>
          </div>

          <div className="footerCol">
            <h2>Community</h2>
            <Link to="/guidelines">Guidelines</Link>
            <Link to="/staff">Community team</Link>
            <Link to="/leaderboard">Leaderboard</Link>
            <Link to="/contact">Contact & reports</Link>
          </div>

          <div className="footerCol">
            <h2>Your account</h2>
            <Link to={youTo}>{session ? "Your space" : "Log in"}</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/contact">Report a problem</Link>
          </div>
        </div>
        <div className="container footerBottom">
          <span>© 2026 Commint. Built by students, for students.</span>
          <span className="footerBottom_note">Be kind. Cite your sources.</span>
        </div>
      </footer>

      <nav className="tabBar" aria-label="Mobile">
        <NavLink
          to="/"
          end
          className={() =>
            path === "/" && !browseActive ? "is-active" : ""
          }
        >
          <Icon name="home" size={21} />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/#browse"
          className={() => (browseActive ? "is-active" : "")}
        >
          <Icon name="compass" size={21} />
          <span>Forums</span>
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) => (isActive ? "is-active" : "")}
        >
          <Icon name="search" size={21} />
          <span>Search</span>
        </NavLink>
        <NavLink
          to="/discover"
          className={({ isActive }) => (isActive ? "is-active" : "")}
        >
          <Icon name="activity" size={21} />
          <span>Activity</span>
        </NavLink>
        <NavLink to={youTo} className={() => (youActive ? "is-active" : "")}>
          <Icon name="user" size={21} />
          <span>{session ? "You" : "Log in"}</span>
        </NavLink>
      </nav>

      <div className={`drawer${drawerOpen ? " drawer--open" : ""}`} aria-hidden={!drawerOpen}>
        <button
          type="button"
          className="drawer_scrim"
          aria-label="Close menu"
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
              aria-label="Close menu"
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
              placeholder="Search the community"
              aria-label="Search the community"
            />
            <button type="submit" className="button button--primary button--sm">
              Go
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
                  <small>Open your space</small>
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
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="button button--primary"
                  onClick={() => setDrawerOpen(false)}
                >
                  Join with Google
                </Link>
              </div>
            )}
          </div>

          <nav className="drawer_links" aria-label="Menu">
            <span className="drawer_label">Browse</span>
            <Link to="/" onClick={() => setDrawerOpen(false)}>
              <Icon name="grid" size={18} /> All forums
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={`/category/${category.slug}`}
                onClick={() => setDrawerOpen(false)}
              >
                <Icon name="book" size={18} /> {category.name}
              </Link>
            ))}
            <span className="drawer_label">Community</span>
            {secondaryLinks.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setDrawerOpen(false)}>
                <Icon name={item.icon} size={18} /> {item.label}
              </Link>
            ))}
          </nav>

          <div className="drawer_footer">
            <ThemeToggle />
            <Link to="/privacy" onClick={() => setDrawerOpen(false)}>
              Privacy
            </Link>
            <Link to="/contact" onClick={() => setDrawerOpen(false)}>
              Contact
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
