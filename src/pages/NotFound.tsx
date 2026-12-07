import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import ThemeToggle from "../components/ThemeToggle";

export default function NotFound() {
  return (
    <div className="notFound">
      <header className="notFound_top">
        <Link to="/" className="brand">
          <span className="brandMark" aria-hidden="true">
            c<span>/</span>
          </span>
          <span className="brandText">
            commint<span className="brandDot">.</span>
          </span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="notFound_main">
        <span className="notFound_code">404</span>
        <h1>This page isn&apos;t in the syllabus.</h1>
        <p>
          The link may be old, the thread may have been removed, or the address
          has a typo. The forums are still where you left them.
        </p>
        <div className="notFound_actions">
          <Link to="/" className="button button--primary">
            <Icon name="home" size={17} />
            Back to the forums
          </Link>
          <Link to="/search" className="button button--ghost">
            <Icon name="search" size={17} />
            Search instead
          </Link>
        </div>
        <div className="notFound_help">
          <span>Looking for your account?</span>
          <Link to="/login">Sign in</Link>
          <span>·</span>
          <Link to="/contact">Contact the team</Link>
        </div>
      </main>
    </div>
  );
}
