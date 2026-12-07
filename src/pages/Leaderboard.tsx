import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import { leaderboard } from "../seed";

const MEDALS = ["1", "2", "3"];

export default function Leaderboard() {
  const trail = [
    { label: "Home", to: "/" },
    { label: "Leaderboard", to: "/leaderboard" },
  ];

  const top = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="page">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader">
        <span className="eyebrow">
          <Icon name="spark" size={16} />
          This semester
        </span>
        <h1>Top helpers</h1>
        <p>
          Ranked by notes shared and how often their replies were marked
          helpful. No prizes — just thanks.
        </p>
      </header>

      <div className="podium">
        {top.map((entry, index) => (
          <div className={`card podiumCard podiumCard--${index + 1}`} key={entry.member.name}>
            <span className="podiumRank">{MEDALS[index]}</span>
            <Avatar name={entry.member.name} color={entry.member.color} size={64} />
            <h2>{entry.member.name}</h2>
            <span className="podiumRole">
              {entry.member.role === "admin" ? "Admin" : entry.member.role === "mod" ? "Moderator" : "Member"}
            </span>
            <div className="podiumStats">
              <div>
                <strong>{entry.notes}</strong>
                <span>notes</span>
              </div>
              <div>
                <strong>{entry.helpful.toLocaleString()}</strong>
                <span>helpful</span>
              </div>
              <div>
                <strong>{entry.streak}</strong>
                <span>streak</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card leaderTable">
        <div className="leaderRow leaderRow--head">
          <span>Rank</span>
          <span>Member</span>
          <span>Notes</span>
          <span>Helpful</span>
          <span>Streak</span>
        </div>
        {rest.map((entry, index) => (
          <div className="leaderRow" key={entry.member.name}>
            <span className="leaderRank">{index + 4}</span>
            <span className="leaderMember">
              <Avatar name={entry.member.name} color={entry.member.color} size={32} />
              <strong>{entry.member.name}</strong>
            </span>
            <span>{entry.notes}</span>
            <span>{entry.helpful.toLocaleString()}</span>
            <span>{entry.streak}</span>
          </div>
        ))}
      </div>

      <div className="noticeCard">
        <Icon name="heart" size={22} />
        <div>
          <strong>Helpful is earned, not gamed.</strong>
          <p>
            Notes count once per course and helpful votes come from other
            members. Moderators can&apos;t boost their own totals.
          </p>
        </div>
        <a href="#browse" className="button button--ghost">
          Share a note
        </a>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
