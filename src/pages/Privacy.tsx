import { Link } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Icon from "../components/Icon";

export default function Privacy() {
  const trail = [
    { label: "Home", to: "/" },
    { label: "Privacy", to: "/privacy" },
  ];

  return (
    <div className="page page--reading">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader">
        <span className="eyebrow">
          <Icon name="shield" size={16} />
          Plain-language privacy
        </span>
        <h1>Privacy note</h1>
        <p>
          What Commint stores, why, and how to get it removed. This is the short
          version written for students, not lawyers.
        </p>
        <span className="pageMeta">Last updated: February 2026</span>
      </header>

      <section className="card proseCard">
        <h2>What we store</h2>
        <ul className="proseList">
          <li>
            <strong>Your Google account basics:</strong> display name, email
            address, and avatar. Google handles your password — we never see it.
          </li>
          <li>
            <strong>What you post:</strong> discussions, replies, reports, and
            saved threads.
          </li>
          <li>
            <strong>Session cookies:</strong> just enough to keep you signed in.
            No advertising trackers.
          </li>
          <li>
            <strong>Basic access logs:</strong> used only for abuse and security
            investigations.
          </li>
        </ul>
      </section>

      <section className="card proseCard">
        <h2>What we don&apos;t collect</h2>
        <ul className="proseList">
          <li>Payment details — the community doesn&apos;t process payments.</li>
          <li>
            Your contacts, location history, or activity on other sites.
          </li>
          <li>
            Private messages are not read by moderators. Reports may quote a
            public post, never a private one.
          </li>
        </ul>
      </section>

      <section className="card proseCard">
        <h2>Your choices</h2>
        <ul className="proseList">
          <li>
            <strong>Edit your profile</strong> from your space at any time.
          </li>
          <li>
            <strong>Delete a reply</strong> from the post menu. Deleting leaves
            no copy in the public forum.
          </li>
          <li>
            <strong>Request account deletion</strong> from the contact page.
            Posts are disassociated within a day.
          </li>
        </ul>
        <div className="proseActions">
          <Link to="/panel" className="button button--primary">
            Open your space
          </Link>
          <Link to="/contact" className="button button--ghost">
            Contact the team
          </Link>
        </div>
      </section>

      <section className="card proseCard">
        <h2>Sharing and retention</h2>
        <p>
          We don&apos;t sell data or share it with advertisers. Data is stored
          with our authentication and database provider, Supabase, and retained
          while your account is active. Reports and moderation logs are kept for
          twelve months so repeat behaviour can be reviewed.
        </p>
        <p>
          If a post contains your personal information, report it with the link
          and it will be removed while the request is checked — not after.
        </p>
      </section>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
