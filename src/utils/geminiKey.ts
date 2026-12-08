/**
 * Runtime Gemini API key handling.
 *
 * The key can come from two places:
 *   1. A key the user pastes into the in-app "AI settings" panel (localStorage).
 *      This is what makes the *deployed* app use real Gemini on any device
 *      without needing a rebuild.
 *   2. The build-time `VITE_GEMINI_API_KEY` env var, kept as a fallback for
 *      developers who prefer baking it in.
 *
 * This module is intentionally tiny and has no dependency on the Gemini SDK,
 * so it can be imported by the shell without loading the heavy SDK bundle.
 */

const STORAGE_KEY = "ecolens.gemini.key.v1";
const CHANGE_EVENT = "ecolens:gemini-key-changed";

function clean(value: string | null | undefined): string {
  return (value ?? "").trim();
}

/** Loosely validates a key so obvious placeholders are rejected. */
export function isPlausibleKey(value: string): boolean {
  const key = clean(value);
  if (key.length < 20) return false;
  if (key.toLowerCase().includes("your_api")) return false;
  return true;
}

function buildTimeKey(): string {
  const env = import.meta.env.VITE_GEMINI_API_KEY;
  const value = clean(typeof env === "string" ? env : "");
  return isPlausibleKey(value) ? value : "";
}

/** The key the user saved on this device, if any. */
export function loadStoredKey(): string {
  try {
    const value = clean(window.localStorage.getItem(STORAGE_KEY));
    return isPlausibleKey(value) ? value : "";
  } catch {
    return "";
  }
}

/** The key currently in effect. A user-saved key overrides the build-time one. */
export function getEffectiveKey(): string {
  return loadStoredKey() || buildTimeKey();
}

/** True when a usable key is available, so live Gemini can be attempted. */
export function isGeminiConfigured(): boolean {
  return getEffectiveKey().length > 0;
}

/** Where the active key came from, for friendly status messages. */
export function keySource(): "user" | "build" | "none" {
  if (loadStoredKey()) return "user";
  if (buildTimeKey()) return "build";
  return "none";
}

/** Persist (or clear, when empty) the user's key and notify listeners. */
export function saveStoredKey(value: string): boolean {
  const key = clean(value);
  try {
    if (!key) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, key);
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredKey(): boolean {
  return saveStoredKey("");
}

/** Subscribe to key changes across tabs and within this app. */
export function subscribeGeminiKey(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}
