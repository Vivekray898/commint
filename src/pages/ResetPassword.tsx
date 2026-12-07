import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import Icon from "../components/Icon";
import { useAuth } from "../auth/AuthProvider";
import { supabase } from "../lib/supabase";

/** Landed from the recovery email: Supabase puts a short-lived session in the
 *  URL, so we only need to collect (and confirm) the new password. */
export default function ResetPassword() {
  const { session, loading } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (hash.get("error") || hash.get("error_description")) setExpired(true);
  }, []);

  useEffect(() => {
    if (loading) return;
    const timer = window.setTimeout(() => {
      if (!session) setExpired(true);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [loading, session]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) {
      setError(failure.message);
      return;
    }
    setDone(true);
    window.setTimeout(() => navigate("/panel", { replace: true }), 1400);
  };

  return (
    <AuthShell>
      <div className="authCard">
        <span className="authEyebrow">Account help</span>
        <h1>{done ? "Password updated" : "Choose a new password"}</h1>

        {expired && !done ? (
          <>
            <p className="authNotice authNotice--warn">
              <Icon name="lock" size={17} />
              This reset link has expired or was already used. Request a fresh
              one and try again.
            </p>
            <Link
              to="/password-forget"
              className="button button--primary button--lg button--block"
            >
              Send a new link
            </Link>
          </>
        ) : done ? (
          <p className="authNotice" role="status">
            <Icon name="check" size={17} />
            You&apos;re signed in with the new password. Taking you to your
            space…
          </p>
        ) : (
          <>
            <p className="authCard_lede">
              Pick something you haven&apos;t used elsewhere. Eight characters
              or more.
            </p>
            <form className="authForm" onSubmit={submit} noValidate>
              <label className="field">
                <span className="field_label">New password</span>
                <span className="field_password">
                  <input
                    type={show ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="field_eye"
                    aria-label={show ? "Hide password" : "Show password"}
                    onClick={() => setShow((value) => !value)}
                  >
                    <Icon name={show ? "eye" : "lock"} size={18} />
                  </button>
                </span>
              </label>

              <label className="field">
                <span className="field_label">Confirm new password</span>
                <input
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Type it again"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                  required
                />
              </label>

              {error && <p className="formError">{error}</p>}

              <button
                type="submit"
                className="button button--primary button--lg button--block"
                disabled={busy || !password || !confirm}
              >
                {busy ? "Saving…" : "Save new password"}
              </button>
            </form>
          </>
        )}

        {!done && (
          <p className="authSwitch">
            <Link to="/login">Back to sign in</Link>
          </p>
        )}
      </div>
    </AuthShell>
  );
}
