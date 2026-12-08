/**
 * Progressive Web App helpers for EcoLens AI.
 *
 * - Captures the browser's install prompt so our own button can trigger it.
 * - Detects standalone mode and iOS (which has no install prompt API).
 * - Registers the service worker in production builds only.
 */

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type InstallListener = () => void;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<InstallListener>();

function notifyInstallState(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch {
      // A broken listener must never break the others.
    }
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Stop Chrome's mini-infobar and show our own friendly banner instead.
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notifyInstallState();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notifyInstallState();
  });
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const displayMode = window.matchMedia?.("(display-mode: standalone)").matches ?? false;
    const iosStandalone =
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    return displayMode || iosStandalone;
  } catch {
    return false;
  }
}

export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const classicIOS = /iPad|iPhone|iPod/.test(ua);
  const ipadOSDesktop = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return classicIOS || ipadOSDesktop;
}

export function canPromptInstall(): boolean {
  return deferredPrompt !== null;
}

/** Subscribe to install availability changes. Returns an unsubscribe function. */
export function onInstallStateChange(listener: InstallListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  if (!deferredPrompt) return "unavailable";
  const event = deferredPrompt;
  // Consume the event: browsers only allow prompt() once per event.
  deferredPrompt = null;
  notifyInstallState();
  try {
    await event.prompt();
    const choice = await event.userChoice;
    return choice.outcome;
  } catch {
    return "unavailable";
  }
}

export function registerServiceWorker(): void {
  if (typeof window === "undefined") return;
  if (!("serviceWorker" in navigator)) return;
  if (!import.meta.env.PROD) return;
  // Service workers need a real HTTP(S) origin — skip the single-file file:// build.
  if (!/^https?:$/.test(window.location.protocol)) return;

  const register = () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Offline support is a bonus — never block the app on it.
    });
  };

  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}
