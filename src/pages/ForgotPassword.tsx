import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import Icon from "../components/Icon";
import { supabase } from "../lib/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: failure } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${window.location.origin}/password-reset` }
    );
    setBusy(false);
    if (failure) setError(failure.message);
    else setSent(true);
  };

  return (
    <AuthShell>
      <div className="authCard">
        <span className="authEyebrow">Account help</span>
        <h1>Reset your password</h1>
        <p className="authCard_lede">
          Enter the email address you signed up with and we&apos;ll send a link
          to set a new password. Google accounts don&apos;t need one.
        </p>

        {sent ? (
          <>
            <p className="authNotice" role="status">
              <Icon name="check" size={17} />
              If an account exists for {email.trim()}, the reset link is on its
              way. Check your spam folder if it hasn&apos;t arrived in a couple
              of minutes.
            </p>
            <Link to="/login" className="button button--ghost button--lg button--block">
              Back to sign in
            </Link>
          </>
        ) : (
          <form className="authForm" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field_label">Email address</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            {error && <p className="formError">{error}</p>}

            <button
              type="submit"
              className="button button--primary button--lg button--block"
              disabled={busy || !email}
            >
              {busy ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}

        <p className="authSwitch">
          Remembered it? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
}
