import { Link } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import RolePill from "../components/RolePill";
import { staff } from "../seed";

const roleOf = (position: string) =>
  position === "Administrator" ? ("admin" as const) : ("moderator" as const);

export default function Staff() {
  const trail = [
    { label: "Home", to: "/" },
    { label: "Community team", to: "/staff" },
  ];

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader">
        <span className="eyebrow">
          <Icon name="shield" size={16} />
          The people behind the forum
        </span>
        <h1>Community team</h1>
        <p>
          Students and recent graduates who keep the space useful. They can move
          threads, remove harmful posts, and help when something breaks.
        </p>
      </header>

      <div className="staffGrid">
        {staff.map((entry) => (
          <article className="card staffCard" key={entry.member.name}>
            <Avatar name={entry.member.name} color={entry.member.color} size={56} />
            <div className="staffCard_body">
              <div className="staffCard_name">
                <h2>{entry.member.name}</h2>
                <RolePill role={roleOf(entry.position)} />
              </div>
              <span className="staffCard_position">{entry.position}</span>
              <p>{entry.scope}</p>
              <span className="staffCard_since">Member since {entry.member.since}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="twoCol twoCol--even">
        <div className="card infoCard">
          <h2>What moderators do</h2>
          <ul className="tipsList">
            <li>Move a thread to the right forum without losing replies.</li>
            <li>Remove personal data and copyrighted files when reported.</li>
            <li>Lock threads that have run their course.</li>
            <li>Suspend accounts for repeated harm, with a written reason.</li>
          </ul>
        </div>
        <div className="card infoCard">
          <h2>What they don&apos;t do</h2>
          <ul className="tipsList">
            <li>Edit your argument because they disagree with it.</li>
            <li>Read private messages or account credentials.</li>
            <li>Act on reports without checking the linked post.</li>
          </ul>
          <Link to="/contact" className="textLink">
            Report a concern <Icon name="arrow-right" size={15} />
          </Link>
        </div>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
