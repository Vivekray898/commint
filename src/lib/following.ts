/** Forum follows are a light, device-local convenience: no account data is
 *  written and the button never claims more than it does. */
const KEY = "PYQwala-forum-follows";

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

export function isFollowing(slug: string): boolean {
  return read().includes(slug);
}

export function toggleFollowing(slug: string): boolean {
  const current = read();
  const next = current.includes(slug)
    ? current.filter((value) => value !== slug)
    : [...current, slug];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or a full quota: keep the in-session toggle usable.
  }
  return next.includes(slug);
}
