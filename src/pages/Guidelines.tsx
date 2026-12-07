import { Link } from "react-router-dom";
import Breadcrumbs, { BreadcrumbsBottom } from "../components/Breadcrumbs";
import Icon from "../components/Icon";
import { guidelines } from "../seed";

const PRINCIPLES = [
  {
    icon: "heart" as const,
    title: "Good faith maano",
    body: "Har koi alag level pe hai. Jo sawal saamne hai uska jawab do, jo tum chahte the wo nahi.",
  },
  {
    icon: "book" as const,
    title: "Jo share karo, source do",
    body: "Course, semester aur source. Apna summary hai to batao. Textbook se hai to reference limit ke andar raho.",
  },
  {
    icon: "shield" as const,
    title: "Logon ki privacy bachao",
    body: "Roll numbers, phone numbers, addresses ya private chats ke screenshots nahi. Report karo, blame game mat karo.",
  },
];

export default function Guidelines() {
  const trail = [
    { label: "Home", to: "/" },
    { label: "Community rules", to: "/guidelines" },
  ];

  return (
    <div className="page page--reading">
      <Breadcrumbs trail={trail} />

      <header className="pageHeader">
        <span className="eyebrow">
          <Icon name="book" size={16} />
          Pehli post se pehle padh lo
        </span>
        <h1>Community rules</h1>
        <p>
          Yeh wahi rules hain jo moderators actually use karte hain. Chhote
          rakhe hain — reports isi page ke hisaab se handle hoti hain, mood se
          nahi.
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
        <h2>Rules</h2>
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
        <h2>Rule toote to kya hota hai</h2>
        <div className="enforcement">
          <div>
            <span className="enforcementStep">Pehli baar</span>
            <h3>Move ya edit</h3>
            <p>
              Post ko sahi forum mein move kiya jaata hai ya private data hata ke
              edit kiya jaata hai, aur thread mein note chhod diya jaata hai.
            </p>
          </div>
          <div>
            <span className="enforcementStep">Dobara</span>
            <h3>Review ke liye hold</h3>
            <p>
              Uploads aur nayi threads dikhne se pehle review ke liye hold hoti
              hain. Baaki jagah padh aur reply kar sakte ho.
            </p>
          </div>
          <div>
            <span className="enforcementStep">Serious</span>
            <h3>Suspend</h3>
            <p>
              Harassment, doxxing ya repeat copyright abuse account suspend kar
              sakta hai. Har suspension reason ke saath log hota hai.
            </p>
          </div>
        </div>
      </section>

      <div className="noticeCard">
        <Icon name="flag" size={22} />
        <div>
          <strong>Kuch rules tod raha hai?</strong>
          <p>
            Post ke report link se batao. Likh rahe ho to link daalo — link wali
            reports ek din mein handle hoti hain.
          </p>
        </div>
        <Link to="/contact" className="button button--ghost">
          Team se baat karo
        </Link>
      </div>

      <BreadcrumbsBottom trail={trail} />
    </div>
  );
}
