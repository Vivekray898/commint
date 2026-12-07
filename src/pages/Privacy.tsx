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
          Simple bhasha mein privacy
        </span>
        <h1>Privacy</h1>
        <p>
          Commint kya store karta hai, kyun, aur kaise hata sakte ho. Students
          ke liye likha short version, lawyers ke liye nahi.
        </p>
        <span className="pageMeta">Aakhri update: February 2026</span>
      </header>

      <section className="card proseCard">
        <h2>Hum kya store karte hain</h2>
        <ul className="proseList">
          <li>
            <strong>Google account ki basics:</strong> display name, email aur
            avatar. Password Google handle karta hai — hum use kabhi nahi dekhte.
          </li>
          <li>
            <strong>Tum kya post karte ho:</strong> discussions, replies,
            reports aur saved threads.
          </li>
          <li>
            <strong>Session cookies:</strong> bas itna ki tum logged in raho.
            Koi ad tracker nahi.
          </li>
          <li>
            <strong>Basic access logs:</strong> sirf abuse aur security
            investigate karne ke liye.
          </li>
        </ul>
      </section>

      <section className="card proseCard">
        <h2>Hum kya collect nahi karte</h2>
        <ul className="proseList">
          <li>Payment details — community payments process nahi karti.</li>
          <li>
            Tumhare contacts, location history, ya doosri sites pe activity.
          </li>
          <li>
            Private messages moderators nahi padhte. Reports mein public post
            quote ho sakta hai, private kabhi nahi.
          </li>
        </ul>
      </section>

      <section className="card proseCard">
        <h2>Tumhare paas options</h2>
        <ul className="proseList">
          <li>
            <strong>Profile edit karo</strong> apni space se, kabhi bhi.
          </li>
          <li>
            <strong>Reply delete karo</strong> post menu se. Delete karne ke baad
            public forum mein copy nahi rehti.
          </li>
          <li>
            <strong>Account deletion request</strong> contact page se. Posts ek
            din mein disassociate ho jaate hain.
          </li>
        </ul>
        <div className="proseActions">
          <Link to="/panel" className="button button--primary">
            Apni space kholo
          </Link>
          <Link to="/contact" className="button button--ghost">
            Team se baat karo
          </Link>
        </div>
      </section>

      <section className="card proseCard">
        <h2>Sharing aur data kitni der rehta hai</h2>
        <p>
          Hum data bechte nahi ya advertisers ke saath share nahi karte. Data
          hamare auth aur database provider Supabase ke paas rehta hai, jab tak
          account active hai. Reports aur moderation logs barah mahine rakhe
          jaate hain taaki repeat behaviour review ho sake.
        </p>
        <p>
          Agar kisi post mein tumhari personal info hai, to link ke saath report
          karo. Check hone tak post hata di jayegi — baad mein nahi.
        </p>
      </section>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
