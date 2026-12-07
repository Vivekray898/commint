import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";

const proof = [
  { name: "Aarav Mehta", color: "#4f46e5", note: "shared 14 DBMS notes" },
  { name: "Priya Nair", color: "#0f766e", note: "answered 42 questions" },
  { name: "Rohan Das", color: "#b45309", note: "helped 9 first-years" },
];

/** Split auth surface: story on the left, focused form on the right. */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <header className="auth_top">
        <Link to="/" className="brand">
          <span className="brandMark" aria-hidden="true">
            c<span>/</span>
          </span>
          <span className="brandText">
            commint<span className="brandDot">.</span>
          </span>
        </Link>
        <div className="auth_topActions">
          <Link to="/" className="auth_back">
            <Icon name="arrow-left" size={16} />
            Back to the forum
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="auth_grid">
        <section className="auth_story">
          <span className="auth_storyLabel">
            <Icon name="spark" size={16} />
            The student commons
          </span>
          <h2>
            The notes you needed
            <br />
            last semester.
          </h2>
          <p>
            Commint is where students trade study material, decode the syllabus,
            and answer the questions nobody had time for in class. Join with
            Google — no new password.
          </p>

          <ul className="auth_points">
            <li>
              <Icon name="check" size={16} />
              Save threads and keep your semester organised
            </li>
            <li>
              <Icon name="check" size={16} />
              Ask anonymously-ish, with a real name and real answers
            </li>
            <li>
              <Icon name="check" size={16} />
              Free, student-run, and moderated by people who study here
            </li>
          </ul>

          <div className="auth_proof">
            <div className="auth_proofAvatars">
              {proof.map((person) => (
                <Avatar key={person.name} name={person.name} color={person.color} size={32} />
              ))}
            </div>
            <p>
              <strong>1,200+ students</strong> sharing notes and answers this
              semester.
            </p>
          </div>
        </section>

        <main className="auth_main">{children}</main>
      </div>

      <footer className="auth_footer">
        <span>© 2026 Commint</span>
        <span>
          <Link to="/guidelines">Guidelines</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/contact">Contact</Link>
        </span>
      </footer>
    </div>
  );
}
