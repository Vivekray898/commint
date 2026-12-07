import { Link } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Icon from "../components/Icon";
import { guidelines } from "../seed";

const PRINCIPLES = [
  {
    icon: "heart" as const,
    title: "Assume good faith",
    body: "People ask questions at different levels. Answer the one in front of you, not the one you wish they'd asked.",
  },
  {
    icon: "book" as const,
    title: "Cite what you share",
    body: "Course, semester, and source. If it's your own summary, say so. If it's from a textbook, stay within fair reference limits.",
  },
  {
    icon: "shield" as const,
    title: "Protect people",
    body: "No roll numbers, phone numbers, addresses, or screenshots of private chats. Report rather than pile on.",
  },
];

export default function Guidelines() {
  const trail = [
    { label: "Home", to: "/" },
    { label: "Community guidelines", to: "/guidelines" },
  ];

  return (
    <div className="page page--reading">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader">
        <span className="eyebrow">
          <Icon name="book" size={16} />
          Read before your first post
        </span>
        <h1>Community guidelines</h1>
        <p>
          These are the rules moderators actually use. They&apos;re short on
          purpose — reports are handled against this page, not a vibe.
        </p>
      </header>

      <div className="principlesGrid">
        {PRINCIPLES.map((principle) => (
          <div className="card principleCard" key={principle.title}>
            <span className="principleIcon">
              <Icon name={principle.icon} size={20} />
            </span>
            <h2>{principle.title}</h2>
            <p>{principle.body}</p>
          </div>
        ))}
      </div>

      <section className="card proseCard">
        <h2>The rules</h2>
        <ol className="ruleList">
          {guidelines.map((rule, index) => (
            <li key={rule}>
              <span className="ruleNumber">{String(index + 1).padStart(2, "0")}</span>
              <p>{rule}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="card proseCard">
        <h2>What happens when a rule is broken</h2>
        <div className="enforcement">
          <div>
            <span className="enforcementStep">First</span>
            <h3>Moved or edited</h3>
            <p>
              The post is moved to the right forum or edited to remove private
              data, and a note is left in the thread.
            </p>
          </div>
          <div>
            <span className="enforcementStep">Repeat</span>
            <h3>Held for review</h3>
            <p>
              Uploads and new threads are held for review before they appear.
              You&apos;ll still be able to read and reply elsewhere.
            </p>
          </div>
          <div>
            <span className="enforcementStep">Serious</span>
            <h3>Suspension</h3>
            <p>
              Harassment, doxxing, or repeated copyright abuse can suspend an
              account. Every suspension is logged with a reason.
            </p>
          </div>
        </div>
      </section>

      <div className="noticeCard">
        <Icon name="flag" size={22} />
        <div>
          <strong>See something that breaks these rules?</strong>
          <p>
            Use the report link on the post. Include the link if you&apos;re
            writing in — reports with a link are handled within a day.
          </p>
        </div>
        <Link to="/contact" className="button button--ghost">
          Contact the team
        </Link>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
