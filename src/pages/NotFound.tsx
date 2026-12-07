import { Link } from "react-router-dom";
import Icon from "../components/Icon";

export default function NotFound() {
  return (
    <div className="notFound notFound--shell">
      <div className="notFound_main">
        <span className="notFound_code">404</span>
        <h1>Yeh page syllabus mein hi nahi hai.</h1>
        <p>
          Link purana ho sakta hai, page hata diya gaya ho, ya address mein typo
          hai. Library wapas khuli hai — wahin se phir se try karo.
        </p>
        <div className="notFound_actions">
          <Link to="/" className="button button--primary">
            <Icon name="home" size={17} />
            Home jao
          </Link>
          <Link to="/pyqs" className="button button--ghost">
            <Icon name="book" size={17} />
            PYQs kholo
          </Link>
        </div>
        <div className="notFound_help">
          <span>Madad chahiye?</span>
          <Link to="/login">Login karo</Link>
          <span>·</span>
          <Link to="/contact">Team se baat karo</Link>
        </div>
      </div>
    </div>
  );
}
