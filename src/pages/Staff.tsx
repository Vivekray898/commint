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
          Forum ke peeche wale log
        </span>
        <h1>Community team</h1>
        <p>
          Students aur abhi pass-out hue log jo yeh space useful rakhte hain.
          Threads move kar sakte hain, harmful posts hata sakte hain, aur kuch
          bigde to help karte hain.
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
              <span className="staffCard_since">{entry.member.since}{" "}se member</span>
            </div>
          </article>
        ))}
      </div>

      <div className="twoCol twoCol--even">
        <div className="card infoCard">
          <h2>Moderators kya karte hain</h2>
          <ul className="tipsList">
            <li>Thread ko sahi forum mein move karte hain, replies gumaye bina.</li>
            <li>Report aaye to personal data aur copyrighted files hata dete hain.</li>
            <li>Jo thread purani ho jaye use lock kar dete hain.</li>
            <li>Baar-baar nuksaan karne pe account suspend karte hain, likhe hue reason ke saath.</li>
          </ul>
        </div>
        <div className="card infoCard">
          <h2>Jo ye log nahi karte</h2>
          <ul className="tipsList">
            <li>Tumhari baat se disagree hone pe usse edit nahi karte.</li>
            <li>Private messages ya account credentials nahi padhte.</li>
            <li>Linked post check kiye bina report pe action nahi lete.</li>
          </ul>
          <Link to="/contact" className="textLink">
            Koi concern report karo <Icon name="arrow-right" size={15} />
          </Link>
        </div>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
