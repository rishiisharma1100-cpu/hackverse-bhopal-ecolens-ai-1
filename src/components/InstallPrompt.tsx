import { useEffect, useState } from "react";
import { Download, Loader2, Share2, ShieldCheck, Smartphone, X } from "lucide-react";
import {
  canPromptInstall,
  isIOSDevice,
  isStandalone,
  onInstallStateChange,
  promptInstall,
} from "../utils/pwa";

const DISMISS_KEY = "ecolens.installBannerDismissed.v1";

function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Friendly bottom banner that offers a one-tap install.
 * Chrome/Edge use the native prompt; iOS gets short Add-to-Home-Screen steps.
 * Hidden automatically once the app is installed or the banner is dismissed.
 */
export default function InstallPrompt() {
  const [available, setAvailable] = useState<boolean>(() => canPromptInstall());
  const [installed, setInstalled] = useState<boolean>(() => isStandalone());
  const [dismissed, setDismissed] = useState<boolean>(() => readDismissed());
  const [iosHelp, setIosHelp] = useState(false);
  const [working, setWorking] = useState(false);
  const ios = isIOSDevice();

  useEffect(
    () =>
      onInstallStateChange(() => {
        setAvailable(canPromptInstall());
        setInstalled(isStandalone());
      }),
    [],
  );

  useEffect(() => {
    const media = window.matchMedia?.("(display-mode: standalone)");
    if (!media) return;
    const onChange = () => setInstalled(isStandalone());
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  if (installed || dismissed) return null;
  if (!available && !ios) return null;

  function hide() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Private mode: the banner will simply return next visit.
    }
  }

  async function handleInstall() {
    if (working) return;
    if (!available) {
      setIosHelp(true);
      return;
    }
    setWorking(true);
    const outcome = await promptInstall();
    setWorking(false);
    if (outcome === "accepted") {
      setDismissed(true);
    } else if (outcome === "unavailable") {
      setIosHelp(true);
    }
  }

  return (
    <aside
      aria-label="Install EcoLens AI"
      className="animate-fade-up fixed inset-x-3 bottom-3 z-50 mb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[22rem]"
    >
      <div className="rounded-2xl border border-emerald-400/25 bg-slate-900/95 p-4 shadow-2xl shadow-emerald-950/60 backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <img
            src="/icons/icon-192.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-xl ring-1 ring-white/10"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">Install EcoLens AI</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
              Add it to your home screen — opens full-screen and keeps working offline.
            </p>
          </div>
          <button
            type="button"
            onClick={hide}
            className="-mr-1 -mt-1 rounded-lg p-1 text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
            aria-label="Dismiss install banner"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {iosHelp ? (
          <div className="animate-fade-up mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[11px] leading-relaxed text-slate-300">
            <p className="flex items-center gap-1.5 font-semibold text-white">
              <Smartphone className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              On iPhone or iPad
            </p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4">
              <li>
                Tap the{" "}
                <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                  <Share2 className="h-3 w-3" aria-hidden="true" /> Share
                </span>{" "}
                button in Safari.
              </li>
              <li>
                Scroll down and choose <span className="font-medium text-white">Add to Home Screen</span>.
              </li>
              <li>
                Tap <span className="font-medium text-white">Add</span> — EcoLens now lives on your
                home screen.
              </li>
            </ol>
            <button
              type="button"
              onClick={hide}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
            >
              Got it
            </button>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              disabled={working}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-3 py-2 text-xs font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-300 hover:to-teal-300 disabled:opacity-60"
            >
              {working ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {working ? "Opening…" : "Install app"}
            </button>
            <button
              type="button"
              onClick={hide}
              className="rounded-xl px-2.5 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
            >
              Not now
            </button>
          </div>
        )}

        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-500">
          <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-400/70" aria-hidden="true" />
          No app store, no extra download, no account required.
        </p>
      </div>
    </aside>
  );
}
