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
        <span className="authEyebrow">Account mein dikkat?</span>
        <h1>Password reset karo</h1>
        <p className="authCard_lede">
          Jis email se sign up kiya tha wo daalo, hum naya password set karne ka
          link bhejenge. Google wale accounts ko iski zaroorat nahi.
        </p>

        {sent ? (
          <>
            <p className="authNotice" role="status">
              <Icon name="check" size={17} />
              Agar {email.trim()} ka account hai, to reset link aa raha hai.
              Do minute mein na aaye to spam folder dekh lo.
            </p>
            <Link to="/login" className="button button--ghost button--lg button--block">
              Wapas login pe
            </Link>
          </>
        ) : (
          <form className="authForm" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field_label">Email</span>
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
              {busy ? "Bhej rahe hain…" : "Reset link bhejo"}
            </button>
          </form>
        )}

        <p className="authSwitch">
          Yaad aa gaya? <Link to="/login">Login karo</Link>
        </p>
      </div>
    </AuthShell>
  );
}
