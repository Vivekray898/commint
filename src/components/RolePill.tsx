import type { Role } from "../lib/supabase";

const LABEL: Record<Role, string> = {
  user: "Member",
  moderator: "Moderator",
  admin: "Admin",
};

export default function RolePill({ role }: { role: Role }) {
  return <span className={`pill pill--${role}`}>{LABEL[role]}</span>;
}
