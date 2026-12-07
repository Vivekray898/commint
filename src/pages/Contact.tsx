import { Link } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Icon from "../components/Icon";

const ROUTES = [
  {
    icon: "flag" as const,
    title: "Report a post",
    body: "Fastest route: use the report link under the post. Reports with a link are handled within a day.",
    action: { label: "How reporting works", to: "/guidelines" },
  },
  {
    icon: "book" as const,
    title: "Wrong or missing notes",
    body: "Start a discussion in the relevant forum, or tell us the course code and what's wrong.",
    action: { label: "Browse forums", to: "/" },
  },
  {
    icon: "shield" as const,
    title: "Copyright or takedown",
    body: "Include the work, the exact link, and a contact address. Material comes down while the claim is checked.",
    action: { label: "Read the policy", to: "/privacy" },
  },
  {
    icon: "user" as const,
    title: "Account access",
    body: "Sign in first if you can, then write from that account so the request can be matched to your profile.",
    action: { label: "Sign in", to: "/login" },
  },
];

export default function Contact() {
  const trail = [
    { label: "Home", to: "/" },
    { label: "Contact", to: "/contact" },
  ];

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader">
        <span className="eyebrow">
          <Icon name="mail" size={16} />
          We read every message
        </span>
        <h1>Contact & reports</h1>
        <p>
          Most things are faster in the forum. For anything private, email the
          team and include the link so it can be checked.
        </p>
      </header>

      <div className="contactGrid">
        {ROUTES.map((route) => (
          <article className="card contactCard" key={route.title}>
            <span className="contactIcon">
              <Icon name={route.icon} size={20} />
            </span>
            <h2>{route.title}</h2>
            <p>{route.body}</p>
            <Link to={route.action.to} className="textLink">
              {route.action.label} <Icon name="arrow-right" size={15} />
            </Link>
          </article>
        ))}
      </div>

      <div className="contactSplit">
        <div className="card contactEmail">
          <span className="contactIcon">
            <Icon name="mail" size={20} />
          </span>
          <h2>Email the team</h2>
          <p>
            For account, privacy, or safety issues. During term we reply within
            two working days; exam weeks take longer.
          </p>
          <a className="button button--primary" href="mailto:contact@commint.net">
            contact@commint.net
            <Icon name="external" size={16} />
          </a>
          <span className="contactFinePrint">
            Never send passwords or private student documents by email.
          </span>
        </div>

        <div className="card contactTimes">
          <h2>Response times</h2>
          <dl className="detailList">
            <div>
              <dt>Reports with a link</dt>
              <dd>Same day</dd>
            </div>
            <div>
              <dt>Copyright claims</dt>
              <dd>Within 24 hours</dd>
            </div>
            <div>
              <dt>General mail</dt>
              <dd>2 working days</dd>
            </div>
            <div>
              <dt>Safety escalation</dt>
              <dd>Immediately</dd>
            </div>
          </dl>
        </div>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
