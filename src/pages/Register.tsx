import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import GoogleButton from "../components/GoogleButton";
import Icon from "../components/Icon";
import { useAuth } from "../auth/AuthProvider";

/** Registration is Google-only — the same flow signs existing members in. */
export default function Register() {
  const { session, profile, signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const google = async () => {
    setBusy(true);
    setError(null);
    const failure = await signInWithGoogle();
    if (failure) setError(failure);
    setBusy(false);
  };

  if (session && profile) return <Navigate to="/panel" replace />;

  return (
    <AuthShell>
      <div className="authCard">
        <span className="authEyebrow">Join in under a minute</span>
        <h1>Create your account</h1>
        <p className="authCard_lede">
          One click with Google. Your name and photo come along, and there&apos;s
          no new password to remember.
        </p>

        <GoogleButton label="Continue with Google" busy={busy} onClick={google} />

        {error && <p className="formError">{error}</p>}

        <ul className="authBenefits">
          <li>
            <span className="authBenefitIcon">
              <Icon name="bookmark" size={17} />
            </span>
            <div>
              <strong>Save what matters</strong>
              <p>Bookmark notes and threads for the week before exams.</p>
            </div>
          </li>
          <li>
            <span className="authBenefitIcon">
              <Icon name="reply" size={17} />
            </span>
            <div>
              <strong>Ask and answer</strong>
              <p>Post questions, share what worked, and build a reputation.</p>
            </div>
          </li>
          <li>
            <span className="authBenefitIcon">
              <Icon name="shield" size={17} />
            </span>
            <div>
              <strong>Moderated by students</strong>
              <p>Real people keep the space useful, kind, and on-topic.</p>
            </div>
          </li>
        </ul>

        <p className="authSwitch">
          Already a member? <Link to="/login">Sign in</Link>
        </p>

        <p className="authFinePrint">
          Email and password sign-up is disabled. By joining you agree to the{" "}
          <Link to="/guidelines">community guidelines</Link>.
        </p>
      </div>
    </AuthShell>
  );
}
