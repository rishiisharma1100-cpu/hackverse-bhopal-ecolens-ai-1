import type { UserProfile } from "../types/auth";

/**
 * Demo auth storage. This is deliberately local-only: it gives the app a
 * realistic entry flow without pretending there is a backend. Passwords are
 * never stored; only a display name, email and join timestamp live here.
 */
const USER_KEY = "ecolens.user.v1";

export function loadUser(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const candidate = parsed as Partial<UserProfile>;
    const name = typeof candidate.name === "string" ? candidate.name.trim() : "";
    const email = typeof candidate.email === "string" ? candidate.email.trim() : "";
    if (name.length < 1 || !email.includes("@")) return null;
    return {
      name: name.slice(0, 60),
      email: email.slice(0, 120),
      joinedAt:
        typeof candidate.joinedAt === "number" && Number.isFinite(candidate.joinedAt)
          ? candidate.joinedAt
          : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveUser(user: UserProfile): void {
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Private mode / quota — the in-memory session still works for this visit.
  }
}

export function clearUser(): void {
  try {
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "E";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase().slice(0, 2) || "E";
}

export function deriveNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? "";
  const cleaned = localPart.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "EcoLens User";
  return cleaned
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .slice(0, 50);
}
