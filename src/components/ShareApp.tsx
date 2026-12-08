import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Laptop,
  Link2,
  Share2,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from "lucide-react";

/**
 * One canonical link for this deployment.
 *
 * The same URL is the permanent public link AND the install link — phones and
 * laptops install the PWA straight from it, and it keeps working even when the
 * machine that built it is switched off.
 */
const SHARE_URL = "https://ecolens-ai-1.netlify.app";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * "Share & install" card.
 *
 * Shows the one canonical public link. The same URL is both the permanent link
 * and the install link: open it once, install the PWA, and it keeps working
 * offline even if the computer that built it is switched off.
 */
export default function ShareApp() {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setCanNativeShare(true);
    }

    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    const ok = await copyText(SHARE_URL);
    if (!ok) return;
    setCopied(true);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
  }, []);

  const handleNativeShare = useCallback(async () => {
    try {
      await navigator.share({
        title: "EcoLens AI 1 — Waste Sorting Assistant",
        text: "Snap it. Sort it. Install EcoLens AI as an app — free, no app store.",
        url: SHARE_URL,
      });
    } catch {
      // Sharing cancelled — nothing to do.
    }
  }, []);

  return (
    <section id="share" aria-labelledby="share-heading" className="mt-9 scroll-mt-24">
      <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.04] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <Share2 className="h-3 w-3" aria-hidden="true" />
              Share the app
            </span>
            <h2
              id="share-heading"
              className="mt-2.5 text-xl font-semibold tracking-tight text-white sm:text-2xl"
            >
              Send EcoLens to any phone or laptop
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
              One link for both: the permanent public link is also the install link. Send it on
              WhatsApp or email — the other device opens it in a browser and installs EcoLens in two
              taps, no app store, no installer, no Windows warnings.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 ring-1 ring-emerald-400/25">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
            Permanent + install link
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-1.5 pl-3">
              <Link2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              <input
                readOnly
                value={SHARE_URL}
                onFocus={(event) => event.currentTarget.select()}
                aria-label="Permanent EcoLens link (also the install link)"
                className="min-w-0 flex-1 bg-transparent text-base text-slate-200 placeholder:text-slate-500 focus:outline-none sm:text-xs"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-400 to-teal-400 px-2.5 py-1.5 text-[11px] font-bold text-emerald-950 shadow transition hover:from-emerald-300 hover:to-teal-300"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {canNativeShare ? (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-200"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Share…
                </button>
              ) : null}
              <a
                href={SHARE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-200"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Open / install
              </a>
            </div>

            <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
              Same URL for sharing and installing. It works on any phone or laptop, even when this
              computer is off. After the first open, the installed app keeps working offline.
            </p>

            <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 text-[11px] leading-relaxed text-slate-400">
              <ShieldCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/80"
                aria-hidden="true"
              />
              No file download, no setup, no “unknown publisher” warning. It is a normal secure
              website that installs like an app.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              How the other device installs it
            </h3>
            <ol className="mt-2.5 space-y-2.5">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[11px] leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">Phone:</span> open the link, then{" "}
                  <span className="text-slate-200">Share → Add to Home Screen</span> on iPhone, or{" "}
                  <span className="text-slate-200">⋮ → Install app</span> on Android.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                  <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[11px] leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">Laptop:</span> open the link in
                  Chrome or Edge and click the{" "}
                  <span className="text-slate-200">install icon</span> in the address bar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[11px] leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">Offline:</span> once installed, the
                  app, bin guide and demo scanner keep working without internet.
                </span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
