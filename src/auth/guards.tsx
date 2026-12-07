import type { ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { ROLE_RANK, type Role } from "../lib/supabase";
import Icon from "../components/Icon";

function PanelLoading() {
  return (
    <div className="container">
      <div className="emptyState">
        <div className="emptyState_icon">
          <Icon name="clock" size={24} />
        </div>
        <h1>One moment…</h1>
        <p>Checking your session and loading your member profile.</p>
        <div className="skeleton skeleton--title" />
      </div>
    </div>
  );
}

function ProfileUnavailable({ message }: { message: string | null }) {
  const { refreshProfile, signOut } = useAuth();
  return (
    <div className="container">
      <div className="emptyState">
        <div className="emptyState_icon">
          <Icon name="alert" size={24} />
        </div>
        <h1>We couldn’t load your profile</h1>
        <p>
          You’re signed in, but your member profile didn’t come back. This is
          usually a brief connection hiccup.
        </p>
        {message && <p className="formError">{message}</p>}
        <div className="emptyState_actions">
          <button
            type="button"
            className="button button--primary"
            onClick={() => void refreshProfile()}
          >
            Try again
          </button>
          <button
            type="button"
            className="button button--ghost"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
          <Link to="/" className="button button--ghost">
            Back to the forum
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Any signed-in member. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, profile, loading, profileError } = useAuth();
  if (loading) return <PanelLoading />;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile) return <ProfileUnavailable message={profileError} />;
  return <>{children}</>;
}

/** Signed in with at least the given role — otherwise bounced to /panel. */
export function RequireRole({
  min,
  children,
}: {
  min: Role;
  children: ReactNode;
}) {
  const { session, profile, loading, profileError } = useAuth();
  if (loading) return <PanelLoading />;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile) return <ProfileUnavailable message={profileError} />;
  if (ROLE_RANK[profile.role] < ROLE_RANK[min]) {
    return <Navigate to="/panel" replace />;
  }
  return <>{children}</>;
}
