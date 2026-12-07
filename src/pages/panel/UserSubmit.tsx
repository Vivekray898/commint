import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { PanelIntro, PanelPage, PaperForm } from "./paperUi";

export default function UserSubmit() {
  return (
    <PanelPage
      trail={[
        { label: "Home", to: "/" },
        { label: "Tumhara panel", to: "/panel" },
        { label: "Paper bhejo" },
      ]}
      back="/panel"
    >
      <PanelIntro
        icon="send"
        eyebrow="Tumhara panel"
        title="Naya paper bhejo"
        lede="Course, sem, subject aur PDF chuno. Moderator approve karega, phir public pe dikhega."
      />
      <PaperForm role="user" />
      <p className="libHint panelHint">
        <Icon name="clock" size={14} />
        Status Pending rahega jab tak moderator check na kare.
      </p>
      <Link to="/panel" className="button button--ghost">
        <Icon name="arrow-left" size={16} />
        Panel pe wapas jao
      </Link>
    </PanelPage>
  );
}
