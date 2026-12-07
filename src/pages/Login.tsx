import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import GoogleButton from "../components/GoogleButton";
import Icon from "../components/Icon";
import { useAuth } from "../auth/AuthProvider";

export default function Login() {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"google" | "password" | null>(null);
  const { session, profile, signInWithGoogle, signInWithPassword } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const description =
      hash.get("error_description") ?? query.get("error_description");
    const code = hash.get("error") ?? query.get("error");
    if (code) setError(description ?? `Google login fail hua (${code})`);
  }, []);

  if (session && profile) return <Navigate to="/panel" replace />;

  const google = async () => {
    setBusy("google");
    setError(null);
    const failure = await signInWithGoogle();
    if (failure) setError(failure);
    setBusy(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("password");
    setError(null);
    const failure = await signInWithPassword(identity.trim(), password);
    setBusy(null);
    if (failure) setError(failure);
    else navigate("/panel");
  };

  return (
    <AuthShell>
      <div className="authCard">
        <span className="authEyebrow">Wapas aa gaye!</span>
        <h1>Login karo</h1>
        <p className="authCard_lede">
          Library kholne ke liye login ki zaroorat nahi. Login sirf forum ke
          liye hai — saved threads, replies aur watchlist sab wait kar rahe hain.
        </p>

        <GoogleButton label="Google se continue karo" busy={busy === "google"} onClick={google} />

        <div className="authDivider">
          <span>ya email se login karo</span>
        </div>

        <form className="authForm" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field_label">Email</span>
            <input
              type="email"
              autoComplete="username"
              placeholder="you@university.edu"
              value={identity}
              onChange={(event) => setIdentity(event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span className="field_label">
              Password
              <Link to="/password-forget" className="field_link">
                Bhool gaye?
              </Link>
            </span>
            <span className="field_password">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Apna password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="field_eye"
                aria-label={showPassword ? "Password chhupao" : "Password dikhao"}
                onClick={() => setShowPassword((value) => !value)}
              >
                <Icon name={showPassword ? "eye" : "lock"} size={18} />
              </button>
            </span>
          </label>

          {error && <p className="formError">{error}</p>}

          <button
            type="submit"
            className="button button--primary button--lg button--block"
            disabled={busy !== null || !identity || !password}
          >
            {busy === "password" ? "Login ho raha hai…" : "Email se login karo"}
          </button>
        </form>

        <p className="authSwitch">
          Naye ho? <Link to="/register">Account banao</Link>
        </p>

        <p className="authFinePrint">
          Aage badhne ka matlab hai ki tum <Link to="/guidelines">community rules</Link>{" "}
          aur <Link to="/privacy">privacy note</Link> se agree karte ho.
        </p>
      </div>
    </AuthShell>
  );
}
