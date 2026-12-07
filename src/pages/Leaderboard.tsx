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
          Is semester ka
        </span>
        <h1>Sabse zyada help karne wale</h1>
        <p>
          Notes share karne aur replies ko helpful mark hone ke hisaab se rank.
          Koi prize nahi — bas thank you.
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
          <strong>Helpful kama ke milta hai, trick se nahi.</strong>
          <p>
            Notes per course ek hi baar count hote hain aur helpful votes
            doosre members dete hain. Moderators apna total boost nahi kar
            sakte.
          </p>
        </div>
        <a href="#browse" className="button button--ghost">
          Note share karo
        </a>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
