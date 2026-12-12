# EcoLens AI 1 - Complete Code Guide

> **Project:** EcoLens AI 1 - waste sorting assistant with Gemini 3.5 Flash Lite vision  
> **Live app (permanent + install link):** <https://ecolens-ai-1.netlify.app>  
> **Generated:** 2026-12-12  
> **Scope:** all hand-written app code used in the build. `node_modules`, `dist`, `dist-offline` and `.env` are intentionally excluded. Secrets are redacted.

---

## Audit summary

| Check | Result |
| --- | --- |
| Production build (`tsc -b && vite build`) | PASS - 1715 modules, 0 errors |
| TypeScript type check | PASS (part of build) |
| Live site | PASS - HTTP 200, assets load |
| Service worker | `ecolens-v14` |
| Item knowledge | Expanded - ~65 offline item families + broad Gemini prompt |
| Live Gemini scan | PASS - real result in ~3-4s |
| Console errors (live) | 0 |
| Stale tunnel links in app code | none (tunnel is developer-only) |
| API key in this document | redacted |

---

## What the app does

1. User uploads / captures a photo, or types an item name.
2. `imageHelper` validates and resizes the photo to 1024px JPEG.
3. `geminiService` sends it to **Gemini 3.5 Flash Lite** with a strict JSON schema.
4. `ResultPanel` shows the bin, **PUT IT IN**, **DO NOT DO THIS**, prep checklist and CO2 impact.
5. If the network or API fails, `fallbackAnalysis` answers instantly so the demo never breaks.

---

## Tech stack - what, where, why

| Technology | Where it is used | Why |
| --- | --- | --- |
| React 19 + TypeScript | `src/App.tsx`, `src/components/*` | Component UI with compile-time safety |
| Vite 7 | `vite.config.ts` | Instant dev server + small optimised build |
| Tailwind CSS 4 | `src/index.css`, component classes | Responsive design without writing lots of CSS |
| Glassmorphism utilities | `.glass`, `.glass-bar`, `.app-aurora` | Premium dark agri-tech look, smooth on phones |
| Gemini 3.5 Flash Lite | `src/services/geminiService.ts` | Vision + structured JSON; Lite keeps scans ~1-4s |
| @google/genai SDK | `geminiService.ts` (lazy import) | Official browser SDK, loaded only on first scan |
| JSON Schema | `WASTE_SCHEMA` | Forces a safe, predictable result shape |
| Offline fallback engine | `fallbackAnalysis.ts` | App keeps working without network / on API errors |
| PWA | `public/manifest.webmanifest`, `public/sw.js` | Installable app + offline shell caching |
| localStorage | `src/utils/storage.ts`, `geminiKey.ts` | History, profile and optional key stay on device |
| Netlify | hosting | Permanent public HTTPS link, laptop can be off |
| lucide-react | all components | Consistent, lightweight icons |
| Error Boundary | `ErrorBoundary.tsx` | A crash in one part never blanks the app |

---

## Project structure

```text
EcoLens AI 1/
├─ dist/                     final website build (deployed to Netlify)
├─ dist-offline/             portable single-file demo (double-click)
├─ src/
│  ├─ App.tsx                app shell + Gemini wiring
│  ├─ main.tsx               React entry
│  ├─ index.css              Tailwind + glass UI + background
│  ├─ components/            Navbar, ScannerCard, ResultPanel, ...
│  ├─ services/              geminiService + fallbackAnalysis
│  ├─ data/                  bin guide + demo presets
│  ├─ types/                 TypeScript types
│  └─ utils/                 key, image, storage, pwa, auth, theme
├─ public/                   manifest, service worker, robots, icons
├─ scripts/                  single-file build + dev tunnel
├─ index.html                HTML entry
├─ package.json              dependencies + scripts
├─ vite.config.ts            build config
├─ START-ECOLENS.cmd         Windows launcher
├─ START-HERE.txt            simple guide
└─ INSTALL-LINK.txt          permanent + install link
```

**Files shown below:** 52 files, 7212 lines of app code.

---

## How to run / install

| Task | Command |
| --- | --- |
| Install dependencies | `npm install` |
| Dev server | `npm run dev` |
| Production build | `npm run build` |
| Build + portable HTML | `npm run build:offline` |
| Preview production build | `npm run preview` |
| Windows one-click | double-click `START-ECOLENS.cmd` |

**Install the app:** open <https://ecolens-ai-1.netlify.app>  
Android: Chrome menu -> Install app. iPhone: Safari -> Share -> Add to Home Screen. Laptop: install icon in the address bar.

---

## Data flow (one line)

`ScannerCard` -> `imageHelper` (resize) -> `geminiService` (Gemini 3.5 Flash Lite + JSON schema) -> `ResultPanel` -> `storage` (history + stats)

---

# 0. Assets (icons)
- `ecolens.ico` - Windows app icon.
- `public/icons/icon-192.png` - PWA icon 192x192.
- `public/icons/icon-512.png` - PWA icon 512x512.
- `public/icons/icon-192-maskable.png` - Maskable PWA icon 192x192.
- `public/icons/icon-512-maskable.png` - Maskable PWA icon 512x512.
- `public/icons/apple-touch-icon.png` - iOS home-screen icon.


---

# 1. App shell

## index.html

**Role:** HTML entry point - meta tags, theme colour, PWA links.  
**Size:** 41 lines

```html
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta
      name="description"
      content="EcoLens AI - point your camera at any waste item and get instant, AI-powered disposal instructions, bin categories and upcycling ideas."
    />
    <meta name="theme-color" content="#050b08" />
    <meta name="color-scheme" content="dark" />
    <meta name="application-name" content="EcoLens AI 1" />

    <!-- Installable app (PWA) -->
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="EcoLens AI 1" />
    <meta name="format-detection" content="telephone=no" />

    <!-- Social preview -->
    <meta property="og:type" content="website" />
    <meta property="og:title" content="EcoLens AI 1 — Instant Waste Sorting" />
    <meta
      property="og:description"
      content="Snap or describe any item. Get the right bin, prep steps and an upcycle idea in seconds."
    />
    <meta property="og:image" content="/icons/icon-512.png" />
    <meta name="twitter:card" content="summary" />

    <title>EcoLens AI 1 — Instant Waste Sorting with Gemini Vision</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## src/main.tsx

**Role:** React root - mounts App into the page.  
**Size:** 24 lines

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { registerServiceWorker } from "./utils/pwa";
import "./index.css";

const container = document.getElementById("root");

if (!container) {
  throw new Error("EcoLens AI: #root element is missing from index.html");
}

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

// Enables offline use and the installable-app experience in production.
registerServiceWorker();
```

## src/App.tsx

**Role:** App shell: auth, history, Gemini wiring, layout and background.  
**Size:** 451 lines

```tsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Info, Leaf, Sparkles, X } from "lucide-react";
import BinGuide from "./components/BinGuide";
import GeminiSettings from "./components/GeminiSettings";
import HowItWorks from "./components/HowItWorks";
import InstallPrompt from "./components/InstallPrompt";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import RecentScans from "./components/RecentScans";
import ResultPanel from "./components/ResultPanel";
import ScannerCard from "./components/ScannerCard";
import ShareApp from "./components/ShareApp";
import { fallbackOutcome } from "./services/fallbackAnalysis";
import type { AnalyzeRequest } from "./services/geminiService";
import type { UserProfile } from "./types/auth";
import type {
  AnalysisOutcome,
  AnalysisSource,
  SamplePreset,
  ScanHistoryItem,
  ScanMode,
  WasteAnalysisResult,
} from "./types/waste";
import { clearUser, loadUser, saveUser } from "./utils/auth";
import { isGeminiConfigured, subscribeGeminiKey } from "./utils/geminiKey";
import { downscaleDataUrl, type CompressedImage } from "./utils/imageHelper";
import { createHistoryId, clearHistory, loadHistory, saveHistory } from "./utils/storage";

const MAX_HISTORY = 12;

const HERO_CHIPS = [
  "Gemini 3.5 Flash Lite vision",
  "5 bin categories",
  "Structured JSON",
  "Offline fallback",
  "CO₂ impact tracking",
];

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => loadUser());
  const [history, setHistory] = useState<ScanHistoryItem[]>(() => loadHistory());
  const [activeResult, setActiveResult] = useState<WasteAnalysisResult | null>(null);
  const [activeSource, setActiveSource] = useState<AnalysisSource | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [geminiReady, setGeminiReady] = useState<boolean>(() => isGeminiConfigured());
  const [geminiSettingsOpen, setGeminiSettingsOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    return subscribeGeminiKey(() => setGeminiReady(isGeminiConfigured()));
  }, []);

  /** Load the (heavy) Gemini SDK only when an analysis actually runs. */
  const runAnalysis = useCallback(async (request: AnalyzeRequest): Promise<AnalysisOutcome> => {
    // The single-file build is opened from disk (file://), where the lazy
    // Gemini chunk does not exist. Use the bundled offline engine there.
    const isWebOrigin =
      typeof window !== "undefined" && /^https?:$/.test(window.location.protocol);
    if (!isWebOrigin) {
      return fallbackOutcome(request.description ?? "");
    }
    try {
      const { analyzeWaste } = await import("./services/geminiService");
      return await analyzeWaste(request);
    } catch (error) {
      // The lazy chunk can still be unavailable offline on a first run.
      console.warn("[EcoLens] Live engine unavailable, using offline fallback:", error);
      return fallbackOutcome(request.description ?? "");
    }
  }, []);

  const beginRequest = useCallback(() => {
    if (inFlightRef.current) return false;
    inFlightRef.current = true;
    setBusy(true);
    setError(null);
    return true;
  }, []);

  const finishRequest = useCallback(() => {
    inFlightRef.current = false;
    setBusy(false);
  }, []);

  const scrollToResultOnMobile = useCallback(() => {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }, []);

  const commit = useCallback(
    (
      result: WasteAnalysisResult,
      source: AnalysisSource,
      noticeText: string | null,
      thumbnail: string | null,
      mode: ScanMode,
    ) => {
      setActiveResult(result);
      setActiveSource(source);
      setNotice(noticeText);
      setError(null);
      setHistory((previous) =>
        [
          {
            id: createHistoryId(),
            createdAt: Date.now(),
            mode,
            source,
            thumbnail,
            result,
          },
          ...previous,
        ].slice(0, MAX_HISTORY),
      );
      scrollToResultOnMobile();
    },
    [scrollToResultOnMobile],
  );

  const handleAnalyzeImage = useCallback(
    async (image: CompressedImage, note: string) => {
      if (!beginRequest()) return;
      try {
        const outcome = await runAnalysis({
          image: { mimeType: image.mimeType, base64: image.base64 },
          description: note,
        });
        const thumbnail = await downscaleDataUrl(image.dataUrl);
        commit(outcome.result, outcome.source, outcome.notice, thumbnail, "image");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while analysing that photo. Please try again.",
        );
      } finally {
        finishRequest();
      }
    },
    [beginRequest, commit, finishRequest, runAnalysis],
  );

  const handleAnalyzeText = useCallback(
    async (description: string) => {
      if (!beginRequest()) return;
      try {
        const outcome = await runAnalysis({ description });
        commit(outcome.result, outcome.source, outcome.notice, null, "text");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while checking that item. Please try again.",
        );
      } finally {
        finishRequest();
      }
    },
    [beginRequest, commit, finishRequest, runAnalysis],
  );

  const handlePreset = useCallback(
    async (preset: SamplePreset) => {
      if (!beginRequest()) return;
      try {
        const outcome = await runAnalysis({ description: preset.prompt });
        // Keep the 1-click demo deterministic: if the live call fell back,
        // show the preset's hand-written, item-specific result instead.
        const result = outcome.source === "gemini" ? outcome.result : preset.fallback;
        commit(result, outcome.source, outcome.notice, preset.thumbnail, "sample");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load that sample. Please try again.",
        );
      } finally {
        finishRequest();
      }
    },
    [beginRequest, commit, finishRequest, runAnalysis],
  );

  const handleSelectHistory = useCallback((item: ScanHistoryItem) => {
    setActiveResult(item.result);
    setActiveSource(item.source);
    setNotice(null);
    setError(null);
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  const handleAuthenticated = useCallback((profile: UserProfile) => {
    saveUser(profile);
    setUser(profile);
    setError(null);
  }, []);

  const handleLogout = useCallback(() => {
    clearUser();
    setUser(null);
    setActiveResult(null);
    setActiveSource(null);
    setNotice(null);
    setError(null);
  }, []);

  const { itemsScanned, co2Saved } = useMemo(() => {
    let total = 0;
    for (const item of history) {
      if (Number.isFinite(item.result.co2SavedKg) && item.result.co2SavedKg > 0) {
        total += item.result.co2SavedKg;
      }
    }
    return { itemsScanned: history.length, co2Saved: total };
  }, [history]);

  if (!user) {
    return (
      <>
        <Login onAuthenticated={handleAuthenticated} />
        <InstallPrompt />
      </>
    );
  }

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden">
        <div className="app-aurora pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
          <div className="bg-grid absolute inset-0 opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40" />
        </div>

        <Navbar
          itemsScanned={itemsScanned}
          co2Saved={co2Saved}
          live={geminiReady}
          user={user}
          onLogout={handleLogout}
          onOpenGeminiSettings={() => setGeminiSettingsOpen(true)}
        />

        <main className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pt-10">
          <section className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1 text-[11px] font-medium text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Multimodal vision + structured JSON, powered by Gemini
            </span>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
              Snap it. Sort it.{" "}
              <span className="bg-gradient-to-r from-lime-300 via-emerald-300 to-teal-300 bg-clip-text text-transparent">
                Save the planet.
              </span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Greasy pizza boxes, poly-lined coffee cups, mystery e-waste — recycling labels are
              confusing. EcoLens AI reads the item, picks the right bin and gives you a
              step-by-step prep plan in seconds.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {HERO_CHIPS.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium text-slate-400"
                >
                  {chip}
                </span>
              ))}
            </div>
          </section>

          <HowItWorks />

          {notice ? (
            <div
              role="status"
              className="animate-fade-up mt-5 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.08] px-4 py-3"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <p className="flex-1 text-xs leading-relaxed text-amber-200">{notice}</p>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="rounded-md p-0.5 text-amber-300/70 transition hover:bg-amber-400/10 hover:text-amber-200"
                aria-label="Dismiss notice"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          {!geminiReady ? (
            <div className="glass mt-5 flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-emerald-950">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">Turn on live Gemini AI</p>
                  <p className="text-[11px] leading-relaxed text-slate-400">
                    The app is in demo mode. Add your free Gemini key once on this device to get
                    real photo analysis of any trash item — where to throw it and where not to.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGeminiSettingsOpen(true)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2.5 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-300 hover:to-teal-300"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Connect Gemini
              </button>
            </div>
          ) : null}

          <div
            id="scanner"
            className="mt-6 grid scroll-mt-24 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)] lg:items-start"
          >
            <ScannerCard
              busy={busy}
              error={error}
              onAnalyzeImage={handleAnalyzeImage}
              onAnalyzeText={handleAnalyzeText}
              onPreset={handlePreset}
              onError={setError}
            />
            <div ref={resultRef} className="scroll-mt-24">
              <ResultPanel result={activeResult} source={activeSource} busy={busy} />
            </div>
          </div>

          <div id="history" className="scroll-mt-24">
            <RecentScans
              items={history}
              onSelect={handleSelectHistory}
              onClear={handleClearHistory}
            />
          </div>

          <ShareApp />

          <BinGuide />
        </main>

        <footer className="mt-4 border-t border-white/5">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-emerald-950">
                    <Leaf className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold text-white">
                    EcoLens <span className="text-emerald-300">AI</span>
                  </p>
                </div>
                <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
                  A friendly waste-sorting assistant for confusing packaging. Point, ask, and get a
                  clear bin plus a prep plan you can actually follow.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["React", "Vite", "Tailwind CSS", "Gemini 3.5 Flash Lite"].map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-400"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <nav aria-label="Footer quick links">
                <h2 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Quick links
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-xs">
                  <li>
                    <a className="inline-block py-1 text-slate-300 transition hover:text-emerald-300" href="#how-it-works">
                      How it works
                    </a>
                  </li>
                  <li>
                    <a className="inline-block py-1 text-slate-300 transition hover:text-emerald-300" href="#scanner">
                      Waste scanner
                    </a>
                  </li>
                  <li>
                    <a className="inline-block py-1 text-slate-300 transition hover:text-emerald-300" href="#history">
                      Recent scans
                    </a>
                  </li>
                  <li>
                    <a className="inline-block py-1 text-slate-300 transition hover:text-emerald-300" href="#bin-guide">
                      Which bin? (guide)
                    </a>
                  </li>
                  <li>
                    <a className="inline-block py-1 text-slate-300 transition hover:text-emerald-300" href="#share">
                      Share / install app
                    </a>
                  </li>
                </ul>
              </nav>

              <div>
                <h2 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Good to know
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-400">
                  <li>5 colour-coded disposal routes</li>
                  <li>Works offline in demo mode</li>
                  <li>History stays in this browser</li>
                  <li>Photos are only sent when you scan</li>
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-2 border-t border-white/5 pt-4 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5">
                <Leaf className="h-3.5 w-3.5 text-emerald-500/70" aria-hidden="true" />
                EcoLens AI · built for a greener hackathon demo
              </p>
              <p>General guidance — always check your local council's waste rules.</p>
            </div>
          </div>
        </footer>

        <InstallPrompt />
        <GeminiSettings
          open={geminiSettingsOpen}
          onClose={() => setGeminiSettingsOpen(false)}
        />
    </div>
  );
}
```

## src/index.css

**Role:** Tailwind import + agri-tech glass utilities, aurora background, animations.  
**Size:** 210 lines

```css
@import "tailwindcss";

@theme {
  --font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, "Noto Sans", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace;
}

@layer base {
  html {
    -webkit-text-size-adjust: 100%;
    scroll-behavior: smooth;
  }

  body {
    background-color: #050b08;
    color: #e2e8f0;
    -webkit-font-smoothing: antialiased;
  }

  ::selection {
    background-color: rgb(52 211 153 / 0.28);
    color: #ecfdf5;
  }

  :focus-visible {
    outline: 2px solid rgb(52 211 153 / 0.75);
    outline-offset: 2px;
  }
}

/* Subtle contour grid used behind the hero. */
.bg-grid {
  background-image:
    linear-gradient(to right, rgb(190 242 100 / 0.055) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(190 242 100 / 0.055) 1px, transparent 1px);
  background-size: 56px 56px;
  -webkit-mask-image: radial-gradient(ellipse 85% 65% at 50% 0%, black 25%, transparent 100%);
  mask-image: radial-gradient(ellipse 85% 65% at 50% 0%, black 25%, transparent 100%);
}

/* Premium agri-tech "forest glass" backdrop. Deep forest base with soft
   lime / emerald / olive glows — pure gradients, no blur filters, so it stays
   smooth on phones and low-end laptops. */
.app-aurora {
  background-color: #050b08;
  background-image:
    radial-gradient(60% 44% at 8% -6%, rgb(163 230 53 / 0.12), transparent 62%),
    radial-gradient(54% 42% at 92% 0%, rgb(16 185 129 / 0.16), transparent 60%),
    radial-gradient(72% 56% at 50% 108%, rgb(132 204 22 / 0.09), transparent 62%),
    radial-gradient(46% 34% at 78% 76%, rgb(22 101 52 / 0.24), transparent 70%),
    radial-gradient(30% 24% at 20% 62%, rgb(101 163 13 / 0.07), transparent 70%),
    linear-gradient(180deg, #050b08 0%, #07110b 52%, #040a07 100%);
}

@layer utilities {
  /* Frosted glass panel — the Windows 11 "acrylic" look, tinted forest green. */
  .glass {
    background:
      linear-gradient(
        155deg,
        rgb(220 255 235 / 0.08) 0%,
        rgb(220 255 235 / 0.022) 46%,
        rgb(190 242 100 / 0.05) 100%
      );
    border: 1px solid rgb(190 242 100 / 0.11);
    box-shadow:
      0 18px 48px -20px rgb(2 18 12 / 0.9),
      0 2px 8px -2px rgb(2 18 12 / 0.55),
      inset 0 1px 0 rgb(236 252 203 / 0.09),
      inset 0 -1px 0 rgb(0 0 0 / 0.25);
    -webkit-backdrop-filter: blur(16px) saturate(150%);
    backdrop-filter: blur(16px) saturate(150%);
  }

  /* Slightly darker glass for the sticky header / bars. */
  .glass-bar {
    background: linear-gradient(180deg, rgb(6 18 12 / 0.84), rgb(4 12 8 / 0.75));
    border-bottom: 1px solid rgb(190 242 100 / 0.08);
    box-shadow: 0 8px 30px -18px rgb(0 0 0 / 0.9);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    backdrop-filter: blur(18px) saturate(160%);
  }

  /* Recessed glass used for inner cards/rows. */
  .glass-inset {
    background: rgb(3 14 9 / 0.42);
    border: 1px solid rgb(190 242 100 / 0.07);
    box-shadow: inset 0 1px 0 rgb(236 252 203 / 0.035);
  }
}


/* Moving scan beam for the loading skeleton. */
.scan-sweep {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 4rem;
  background: linear-gradient(
    to bottom,
    transparent,
    rgb(52 211 153 / 0.16),
    rgb(52 211 153 / 0.32),
    rgb(52 211 153 / 0.16),
    transparent
  );
  animation: scan-sweep 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

@keyframes scan-sweep {
  0% {
    transform: translateY(-110%);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    transform: translateY(650%);
    opacity: 0;
  }
}

/* Shimmering skeleton blocks. */
.skeleton {
  position: relative;
  overflow: hidden;
  background-color: rgb(30 41 59 / 0.65);
}

.skeleton::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgb(148 163 184 / 0.14), transparent);
  animation: skeleton-shimmer 1.6s infinite;
}

@keyframes skeleton-shimmer {
  100% {
    transform: translateX(100%);
  }
}

.animate-fade-up {
  animation: fade-up 0.45s ease-out both;
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.animate-pop {
  animation: pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes pop {
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.thin-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgb(51 65 85) transparent;
}

.thin-scroll::-webkit-scrollbar {
  height: 6px;
  width: 6px;
}

.thin-scroll::-webkit-scrollbar-thumb {
  background: rgb(51 65 85);
  border-radius: 9999px;
}

.thin-scroll::-webkit-scrollbar-track {
  background: transparent;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

# 2. UI components

## src/components/Navbar.tsx

**Role:** Sticky glass header: stats, Live/Demo badge, AI Settings, profile.  
**Size:** 191 lines

```tsx
import { useEffect, useRef, useState } from "react";
import { Crown, Leaf, LogOut, Recycle, Settings2, Share2, Sparkles, Wind } from "lucide-react";
import type { UserProfile } from "../types/auth";
import { initialsFor } from "../utils/auth";
import { formatCo2 } from "../utils/format";

interface NavbarProps {
  itemsScanned: number;
  co2Saved: number;
  live: boolean;
  user: UserProfile;
  onLogout: () => void;
  onOpenGeminiSettings: () => void;
}

export default function Navbar({
  itemsScanned,
  co2Saved,
  live,
  user,
  onLogout,
  onOpenGeminiSettings,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setMenuOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const firstName = user.name.trim().split(/\s+/)[0] || "there";

  return (
    <header className="glass-bar sticky top-0 z-40 pb-3 [padding-top:max(0.75rem,env(safe-area-inset-top))]">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-emerald-950 shadow-lg shadow-emerald-500/20">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold tracking-tight text-white">
              EcoLens <span className="text-emerald-300">AI</span>
            </p>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              Welcome back, {firstName}
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-2.5 py-1.5 sm:flex">
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <Recycle className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              <span className="hidden sm:inline">Scanned</span>
              <span className="font-semibold tabular-nums text-white">{itemsScanned}</span>
            </span>
            <span className="h-3.5 w-px bg-white/10" aria-hidden="true" />
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <Wind className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span className="hidden sm:inline">CO₂ saved</span>
              <span className="font-semibold tabular-nums text-white">{formatCo2(co2Saved)}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenGeminiSettings}
            className={[
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium ring-1 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40",
              live
                ? "bg-emerald-500/10 text-emerald-300 ring-emerald-400/25"
                : "bg-amber-500/10 text-amber-300 ring-amber-400/25",
            ].join(" ")}
            title={
              live
                ? "Gemini 3.5 Flash Lite is connected — click to manage your key"
                : "Demo mode — click to add your Gemini API key"
            }
            aria-label={live ? "Gemini connected — open AI settings" : "Demo mode — open AI settings"}
          >
            {live ? (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden="true" />
            )}
            <span className="hidden md:inline">{live ? "Live Gemini" : "Demo Mode"}</span>
          </button>

          <button
            type="button"
            onClick={onOpenGeminiSettings}
            title="Gemini AI settings"
            aria-label="Gemini AI settings"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40"
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <a
            href="#share"
            title="Share or install EcoLens AI"
            aria-label="Share or install EcoLens AI"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
          </a>

          <div className="relative">
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title={`${user.name} — account menu`}
              className="flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] pl-1 pr-2.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-[11px] font-bold text-emerald-950">
                {initialsFor(user.name)}
              </span>
              <span className="hidden max-w-24 truncate sm:block">{user.name}</span>
            </button>

            {menuOpen ? (
              <div
                ref={menuRef}
                role="menu"
                aria-label="Account menu"
                className="animate-fade-up absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-white/10 bg-slate-900/95 shadow-2xl shadow-emerald-950/50 backdrop-blur-xl"
              >
                <div className="border-b border-white/5 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                  <p className="truncate text-[11px] text-slate-400">{user.email}</p>
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    Eco member
                  </p>
                </div>
                <div className="px-4 py-3 text-[11px] text-slate-400">
                  <p className="flex items-center justify-between">
                    <span>Items scanned</span>
                    <span className="font-semibold tabular-nums text-white">{itemsScanned}</span>
                  </p>
                  <p className="mt-1 flex items-center justify-between">
                    <span>CO₂ avoided</span>
                    <span className="font-semibold tabular-nums text-emerald-300">
                      {formatCo2(co2Saved)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2 border-t border-white/5 px-4 py-2.5 text-left text-xs font-medium text-slate-300 transition hover:bg-rose-500/10 hover:text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
```

## src/components/ScannerCard.tsx

**Role:** Photo upload / camera / text input, presets and Analyze button.  
**Size:** 408 lines

```tsx
import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  ScanLine,
  Sparkles,
  Type as TextIcon,
  Upload,
  X,
} from "lucide-react";
import { samplePresets } from "../data/samplePresets";
import { compressImageFile, type CompressedImage } from "../utils/imageHelper";
import type { SamplePreset } from "../types/waste";

interface ScannerCardProps {
  busy: boolean;
  error: string | null;
  onAnalyzeImage: (image: CompressedImage, note: string) => void;
  onAnalyzeText: (description: string) => void;
  onPreset: (preset: SamplePreset) => void;
  onError: (message: string | null) => void;
}

type Tab = "photo" | "text";

const EXAMPLE_QUERIES = [
  "empty aerosol deodorant can",
  "broken phone charger",
  "greasy pizza box",
];

export default function ScannerCard({
  busy,
  error,
  onAnalyzeImage,
  onAnalyzeText,
  onPreset,
  onError,
}: ScannerCardProps) {
  const [tab, setTab] = useState<Tab>("photo");
  const [preview, setPreview] = useState<CompressedImage | null>(null);
  const [note, setNote] = useState("");
  const [description, setDescription] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [compressing, setCompressing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const controlsDisabled = busy || compressing;
  const canAnalyzeImage = Boolean(preview) && !controlsDisabled;
  const canAnalyzeText = description.trim().length >= 3 && !controlsDisabled;

  async function ingestFile(file: File | null | undefined) {
    if (!file) return;
    onError(null);
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      setPreview(compressed);
    } catch (err) {
      setPreview(null);
      onError(err instanceof Error ? err.message : "That image could not be read.");
    } finally {
      setCompressing(false);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    // Reset so picking the same file again still fires onChange.
    event.target.value = "";
    void ingestFile(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    if (controlsDisabled) return;
    void ingestFile(event.dataTransfer.files?.[0] ?? null);
  }

  function removePreview() {
    if (busy) return;
    setPreview(null);
    setNote("");
    onError(null);
  }

  return (
    <section className="glass rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <ScanLine className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            Waste Scanner
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Step 1: add or describe the item. Step 2: press Analyze.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-400/15 bg-emerald-400/5 px-2 py-1 text-[10px] font-medium text-emerald-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Gemini 3.5 Flash Lite
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-white/5 bg-slate-950/60 p-1">
        <button
          type="button"
          onClick={() => setTab("photo")}
          disabled={busy}
          className={[
            "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
            tab === "photo"
              ? "bg-emerald-400/15 text-emerald-200 shadow-inner shadow-emerald-400/5"
              : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
          ].join(" ")}
          aria-pressed={tab === "photo"}
        >
          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
          Photo scan
        </button>
        <button
          type="button"
          onClick={() => setTab("text")}
          disabled={busy}
          className={[
            "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
            tab === "text"
              ? "bg-emerald-400/15 text-emerald-200 shadow-inner shadow-emerald-400/5"
              : "text-slate-400 hover:bg-white/5 hover:text-slate-200",
          ].join(" ")}
          aria-pressed={tab === "text"}
        >
          <TextIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Describe it
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
          <p className="flex-1 leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={() => onError(null)}
            className="rounded-md p-0.5 text-rose-300/70 transition hover:bg-rose-400/10 hover:text-rose-200"
            aria-label="Dismiss error"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {tab === "photo" ? (
        <div className="mt-3 space-y-3">
          {preview ? (
            <div className="animate-fade-up">
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950">
                <img
                  src={preview.dataUrl}
                  alt="Waste item preview"
                  className="h-56 w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-2.5">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-[10px] font-semibold text-emerald-200 ring-1 ring-emerald-400/25 backdrop-blur">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Photo ready
                  </span>
                  <button
                    type="button"
                    onClick={removePreview}
                    disabled={busy}
                    className="pointer-events-auto rounded-lg bg-slate-950/70 p-1.5 text-slate-300 ring-1 ring-white/10 backdrop-blur transition hover:bg-rose-500/20 hover:text-rose-200 disabled:cursor-not-allowed"
                    aria-label="Remove photo"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-slate-950/95 to-transparent px-3 pb-2.5 pt-8 text-[11px] text-slate-300">
                  <span className="truncate">{preview.fileName}</span>
                  <span className="shrink-0 tabular-nums text-slate-400">
                    {preview.width}×{preview.height} · ~{preview.approxKb} KB
                  </span>
                </div>
              </div>

              <label className="mt-3 block">
                <span className="mb-1.5 block text-[11px] font-medium text-slate-400">
                  Add context (optional)
                </span>
                <input
                  type="text"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={140}
                  disabled={controlsDisabled}
                  placeholder="e.g. the inside is greasy, or it still has liquid"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2.5 text-base text-slate-100 placeholder:text-slate-400 focus:border-emerald-400/50 focus:outline-none disabled:opacity-60 sm:text-sm"
                />
              </label>
            </div>
          ) : (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                if (!controlsDisabled) setDragActive(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setDragActive(false);
              }}
              onDrop={handleDrop}
              className={[
                "overflow-hidden rounded-xl border-2 border-dashed transition focus-within:border-emerald-400/60 focus-within:ring-2 focus-within:ring-emerald-400/25",
                dragActive
                  ? "border-emerald-400/70 bg-emerald-400/10"
                  : "border-white/10 bg-slate-950/40",
                controlsDisabled ? "opacity-70" : "",
              ].join(" ")}
            >
              <input
                id="ecolens-photo-upload"
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleInputChange}
                disabled={controlsDisabled}
                className="sr-only"
              />

              {compressing ? (
                <div className="flex min-h-56 flex-col items-center justify-center px-6 py-8 text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-emerald-300" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-slate-200">Optimising your photo…</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Resizing to 1024px so large camera files upload fast
                  </p>
                </div>
              ) : (
                <>
                  <label
                    htmlFor="ecolens-photo-upload"
                    className={[
                      "flex min-h-44 flex-col items-center justify-center px-6 pb-3 pt-8 text-center transition",
                      controlsDisabled
                        ? "cursor-not-allowed"
                        : "cursor-pointer hover:bg-emerald-400/[0.04]",
                    ].join(" ")}
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                      <ImagePlus className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="mt-3 block text-sm font-semibold text-slate-100">
                      <span className="sm:hidden">Tap to add a photo</span>
                      <span className="hidden sm:inline">Drop a photo here, or click to browse</span>
                    </span>
                    <span className="mt-1 block text-xs text-slate-400">
                      JPG, PNG or WebP · up to 20 MB · resized locally
                    </span>
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-slate-300">
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      Choose file
                    </span>
                  </label>
                  <div className="flex justify-center px-6 pb-6">
                    <button
                      type="button"
                      onClick={() => {
                        if (!controlsDisabled) cameraInputRef.current?.click();
                      }}
                      disabled={controlsDisabled}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Camera className="h-3 w-3" aria-hidden="true" />
                      Take photo
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (preview) onAnalyzeImage(preview, note.trim());
            }}
            disabled={!canAnalyzeImage}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-3 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-300 hover:to-teal-300 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:shadow-none"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ScanLine className="h-4 w-4" aria-hidden="true" />
            )}
            {busy ? "Scanning with Gemini…" : "Analyze this item"}
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-slate-400">
              Describe the item or packaging
            </span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value.slice(0, 280))}
              disabled={controlsDisabled}
              rows={4}
              placeholder="e.g. empty aerosol deodorant can with the plastic cap still on…"
              className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2.5 text-base leading-relaxed text-slate-100 placeholder:text-slate-400 focus:border-emerald-400/50 focus:outline-none disabled:opacity-60 sm:text-sm"
            />
          </label>
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>No photo? Text is enough for a quick check.</span>
            <span className="tabular-nums">{description.length}/280</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {EXAMPLE_QUERIES.map((query) => (
              <button
                key={query}
                type="button"
                onClick={() => setDescription(query)}
                disabled={controlsDisabled}
                className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] text-slate-400 transition hover:border-emerald-400/30 hover:text-emerald-200 disabled:opacity-50"
              >
                {query}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (canAnalyzeText) onAnalyzeText(description.trim());
            }}
            disabled={!canAnalyzeText}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-3 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-300 hover:to-teal-300 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:shadow-none"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ScanLine className="h-4 w-4" aria-hidden="true" />
            )}
            {busy ? "Analyzing with Gemini…" : "Analyze this item"}
          </button>
        </div>
      )}

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        disabled={controlsDisabled}
        aria-label="Take a photo with your device camera"
        className="sr-only"
        tabIndex={-1}
      />

      <div className="mt-5 border-t border-white/5 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            No prop? Try a sample
          </p>
          <span className="text-[10px] text-slate-400">1-click demo</span>
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {samplePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPreset(preset)}
              disabled={controlsDisabled}
              className="group flex items-center gap-2.5 rounded-xl border border-white/5 bg-white/[0.02] p-2 text-left transition hover:border-emerald-400/30 hover:bg-emerald-400/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src={preset.thumbnail}
                alt=""
                loading="lazy"
                className="h-10 w-14 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
              />
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-slate-200 group-hover:text-white">
                  {preset.label}
                </span>
                <span className="block truncate text-[10px] text-slate-400">{preset.tagline}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
```

## src/components/ResultPanel.tsx

**Role:** Result card: bin, PUT IT IN / DO NOT DO THIS, checklist, CO2, upcycle idea.  
**Size:** 336 lines

```tsx
import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RotateCcw,
  ScanLine,
  Sparkles,
  TriangleAlert,
  Wind,
} from "lucide-react";
import type { AnalysisSource, WasteAnalysisResult } from "../types/waste";
import { getBinGuideEntry } from "../data/binGuide";
import { getCategoryTheme } from "../utils/categoryTheme";
import { formatCo2 } from "../utils/format";

interface ResultPanelProps {
  result: WasteAnalysisResult | null;
  source: AnalysisSource | null;
  busy: boolean;
}

function ScanningSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-live="polite"
      className="glass relative overflow-hidden rounded-2xl p-5"
    >
      <div className="scan-sweep" aria-hidden="true" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-300" aria-hidden="true" />
            Scanning with Gemini…
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-slate-400">
            Structured JSON
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Identifying materials, checking bin rules and writing your prep plan.
        </p>

        <div className="mt-5 space-y-3">
          <div className="skeleton h-6 w-24 rounded-full" />
          <div className="skeleton h-8 w-3/4 rounded-lg" />
          <div className="flex gap-2">
            <div className="skeleton h-5 w-20 rounded-full" />
            <div className="skeleton h-5 w-24 rounded-full" />
            <div className="skeleton h-5 w-16 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <div className="skeleton h-16 rounded-xl" />
            <div className="skeleton h-16 rounded-xl" />
          </div>
          <div className="space-y-2 pt-2">
            <div className="skeleton h-12 rounded-xl" />
            <div className="skeleton h-12 rounded-xl" />
            <div className="skeleton h-12 rounded-xl" />
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/[0.05] p-3">
          <div className="skeleton h-3.5 w-40 rounded" />
          <div className="skeleton mt-2 h-3 w-full rounded" />
        </div>
      </div>
    </section>
  );
}

function EmptyState() {
  const steps = [
    "Add a photo, take one, or type what the item is.",
    "Press Analyze — you get the bin, prep steps and a mistake to avoid.",
    "Tick each prep step; when all are done, it is ready to sort.",
  ];

  return (
    <section className="glass flex h-full flex-col justify-center rounded-2xl p-6 text-center sm:p-8">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
        <ScanLine className="h-8 w-8" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-white">Your sorting plan appears here</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-400">
        Scan a real item or tap a sample. EcoLens AI identifies the material, picks the right bin
        and gives you a step-by-step prep checklist.
      </p>
      <ol className="mx-auto mt-5 w-full max-w-sm space-y-2.5 text-left">
        {steps.map((step, index) => (
          <li
            key={step}
            className="flex items-start gap-2.5 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-400/15 text-[10px] font-bold text-emerald-300">
              {index + 1}
            </span>
            <span className="text-xs leading-relaxed text-slate-300">{step}</span>
          </li>
        ))}
      </ol>
      <p className="mx-auto mt-4 max-w-sm text-[11px] leading-relaxed text-slate-400">
        No item handy? Tap one of the sample chips on the left. Everything works even without an
        API key.
      </p>
    </section>
  );
}

export default function ResultPanel({ result, source, busy }: ResultPanelProps) {
  const [completed, setCompleted] = useState<boolean[]>([]);

  useEffect(() => {
    setCompleted(result ? new Array(result.actionSteps.length).fill(false) : []);
  }, [result]);

  if (busy) return <ScanningSkeleton />;
  if (!result) return <EmptyState />;

  const theme = getCategoryTheme(result.disposalCategory);
  const guide = getBinGuideEntry(result.disposalCategory);
  const CategoryIcon = theme.Icon;
  const doneCount = completed.filter(Boolean).length;
  const total = result.actionSteps.length;
  const allDone = total > 0 && doneCount === total;
  const confidenceLabel =
    result.confidence >= 85 ? "High confidence" : result.confidence >= 65 ? "Moderate confidence" : "Low — verify locally";
  const drivingKm = result.co2SavedKg > 0 ? result.co2SavedKg / 0.17 : 0;
  const drivingText =
    drivingKm >= 0.1 ? (drivingKm >= 10 ? `${Math.round(drivingKm)}` : drivingKm.toFixed(1)) : null;

  function toggleStep(index: number) {
    setCompleted((previous) => {
      const base = previous.length === total ? previous : new Array(total).fill(false);
      return base.map((value, position) => (position === index ? !value : value));
    });
  }

  return (
    <section className="glass animate-fade-up overflow-hidden rounded-2xl">
      <div className="relative p-5">
        <div
          className={`pointer-events-none absolute -right-24 -top-28 h-64 w-64 rounded-full blur-3xl ${theme.glow}`}
          aria-hidden="true"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${theme.badge}`}
            >
              <CategoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {theme.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              {result.confidence}% confidence
            </span>
            <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-white/5 bg-slate-950/50 px-2 py-1 text-[10px] text-slate-400">
              {source === "gemini" ? (
                <>
                  <Sparkles className="h-3 w-3 text-emerald-400/80" aria-hidden="true" />
                  Gemini 3.5 Flash Lite
                </>
              ) : (
                <>
                  <ScanLine className="h-3 w-3 text-amber-400/80" aria-hidden="true" />
                  Demo fallback
                </>
              )}
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
            {result.itemName}
          </h2>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {result.materialsDetected.map((material) => (
              <span
                key={material}
                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-300"
              >
                {material}
              </span>
            ))}
          </div>

          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400">
            <span className="font-semibold uppercase tracking-wide text-slate-500">Put it in</span>
            <span className={`font-semibold ${theme.text}`}>{guide.route}</span>
            <span aria-hidden="true">·</span>
            <span>{guide.rule}</span>
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-slate-950/50 p-3">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400">
                <span>Identification</span>
                <span className="font-semibold tabular-nums text-slate-300">{result.confidence}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${theme.bar}`}
                  style={{ width: `${Math.max(2, Math.min(100, result.confidence))}%` }}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-slate-400">{confidenceLabel}</p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-slate-950/50 p-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-400/20">
                <Wind className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Est. CO₂ avoided</p>
                <p className="text-sm font-semibold text-white">{formatCo2(result.co2SavedKg)}</p>
                {drivingText ? (
                  <p className="text-[10px] text-slate-400">≈ {drivingText} km of driving</p>
                ) : (
                  <p className="text-[10px] text-slate-400">A small but real saving</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5 border-t border-white/5 p-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              What to do next
            </h3>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] tabular-nums text-slate-400">
                {doneCount}/{total} done
              </span>
              <button
                type="button"
                onClick={() => setCompleted(new Array(total).fill(false))}
                disabled={doneCount === 0}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Do these before the item goes in the bin.
          </p>

          <ul className="mt-2.5 space-y-2">
            {result.actionSteps.map((step, index) => {
              const done = completed[index] ?? false;
              return (
                <li key={`${index}-${step.slice(0, 24)}`}>
                  <button
                    type="button"
                    onClick={() => toggleStep(index)}
                    aria-pressed={done}
                    className={[
                      "group flex w-full items-start gap-3 rounded-xl border p-3 text-left transition",
                      done
                        ? "border-emerald-400/20 bg-emerald-400/[0.05]"
                        : "border-white/10 bg-white/[0.02] hover:border-emerald-400/25 hover:bg-white/[0.04]",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                        done
                          ? "border-emerald-400 bg-emerald-400 text-emerald-950"
                          : "border-slate-600 bg-slate-900 text-transparent group-hover:border-emerald-400/60",
                      ].join(" ")}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <span
                      className={[
                        "text-[13px] leading-relaxed transition",
                        done
                          ? "text-slate-400 line-through decoration-slate-600"
                          : "text-slate-200",
                      ].join(" ")}
                    >
                      {step}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {allDone ? (
            <div className="animate-pop mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2.5 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              All prepped — this item is ready for the {theme.label.toLowerCase()} route.
            </div>
          ) : null}
        </div>

        <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.07] p-3.5">
          <div className="flex items-center gap-2 text-amber-300">
            <TriangleAlert className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">Do not do this</h3>
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-amber-100/90">{result.commonMistake}</p>
        </div>

        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3.5">
          <div className="flex items-center gap-2 text-emerald-300">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">Upcycle idea</h3>
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-emerald-100/90">{result.upcycleIdea}</p>
        </div>

        <p className="text-[10px] leading-relaxed text-slate-400">
          Guidance reflects common municipal rules. Facilities vary — check your local council page
          for anything unusual or hazardous.{" "}
          <a
            href="#bin-guide"
            className="font-medium text-emerald-300 underline-offset-2 hover:text-emerald-200 hover:underline"
          >
            Open the full bin guide →
          </a>
        </p>
      </div>
    </section>
  );
}
```

## src/components/RecentScans.tsx

**Role:** Local scan history list with re-open and clear.  
**Size:** 96 lines

```tsx
import { ArrowUpRight, History, Trash2 } from "lucide-react";
import type { ScanHistoryItem } from "../types/waste";
import { getCategoryTheme } from "../utils/categoryTheme";
import { formatCo2, formatRelativeTime, formatTimestamp } from "../utils/format";

interface RecentScansProps {
  items: ScanHistoryItem[];
  onSelect: (item: ScanHistoryItem) => void;
  onClear: () => void;
}

export default function RecentScans({ items, onSelect, onClear }: RecentScansProps) {
  return (
    <section className="mt-7" aria-label="Recent scans">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <History className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          Recent scans
          {items.length > 0 ? (
            <span className="rounded-full border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-slate-400">
              {items.length}
            </span>
          ) : null}
        </h2>
        {items.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Clear history
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-white/10 bg-white/[0.01] px-5 py-6 text-center text-xs text-slate-400">
          No scans yet — try a sample above. History stays in this browser only.
        </div>
      ) : (
        <div className="thin-scroll mt-3 flex gap-3 overflow-x-auto pb-2">
          {items.map((item) => {
            const theme = getCategoryTheme(item.result.disposalCategory);
            const Icon = theme.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                title={formatTimestamp(item.createdAt)}
                className="group w-44 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-900/60 text-left transition hover:border-emerald-400/30 hover:bg-slate-900"
              >
                <div className="relative h-20 w-full overflow-hidden bg-slate-950">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition group-hover:scale-105 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Icon className={`h-7 w-7 ${theme.text}`} aria-hidden="true" />
                    </div>
                  )}
                  <span
                    className={`absolute left-1.5 top-1.5 inline-flex max-w-[85%] items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold ring-1 backdrop-blur ${theme.badge}`}
                  >
                    <Icon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{theme.label}</span>
                  </span>
                  <span className="absolute right-1.5 top-1.5 rounded-md bg-slate-950/70 p-1 text-slate-300 opacity-0 backdrop-blur transition group-hover:opacity-100">
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="truncate text-[11px] font-semibold text-slate-200">
                    {item.result.itemName}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2 text-[9px] text-slate-400">
                    <span>{formatRelativeTime(item.createdAt)}</span>
                    <span className="shrink-0 font-medium tabular-nums text-cyan-300/80">
                      {formatCo2(item.result.co2SavedKg)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
```

## src/components/BinGuide.tsx

**Role:** Five-bin reference guide.  
**Size:** 102 lines

```tsx
import { Check, Lightbulb, X } from "lucide-react";
import { BIN_GUIDE } from "../data/binGuide";
import { getCategoryTheme } from "../utils/categoryTheme";

export default function BinGuide() {
  return (
    <section id="bin-guide" aria-labelledby="bin-guide-heading" className="mt-9 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
            Quick reference
          </span>
          <h2
            id="bin-guide-heading"
            className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl"
          >
            Which bin does it go in?
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
            Five simple routes. If an item could fit two, choose the safer one — when in doubt, keep
            it out of recycling.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/20 bg-amber-400/[0.06] px-2.5 py-1.5 text-[10px] text-amber-200">
          <Lightbulb className="h-3 w-3 shrink-0" aria-hidden="true" />
          Local rules can differ — check your council page.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {BIN_GUIDE.map((entry) => {
          const theme = getCategoryTheme(entry.category);
          const Icon = theme.Icon;
          return (
            <article
              key={entry.category}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/40"
            >
              <div className="p-4">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${theme.iconTile}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white">{theme.label}</h3>
                    <p className="text-[11px] text-slate-400">{entry.route}</p>
                  </div>
                </div>

                <p className={`mt-3 text-xs font-medium ${theme.text}`}>{entry.rule}</p>

                <div className="mt-3 grid gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">
                      Put in
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {entry.goesIn.map((item) => (
                        <li key={item} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                          <Check
                            className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400/80"
                            aria-hidden="true"
                          />
                          <span className="leading-snug">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-300/80">
                      Keep out
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {entry.keepOut.map((item) => (
                        <li key={item} className="flex items-start gap-1.5 text-[11px] text-slate-400">
                          <X
                            className="mt-0.5 h-3 w-3 shrink-0 text-rose-400/70"
                            aria-hidden="true"
                          />
                          <span className="leading-snug">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <p className="mt-auto border-t border-white/5 bg-white/[0.02] px-4 py-2.5 text-[10px] leading-relaxed text-slate-400">
                <span className="font-semibold text-slate-300">Why it matters: </span>
                {entry.whyItMatters}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
```

## src/components/HowItWorks.tsx

**Role:** Beginner-friendly 3-step explainer strip.  
**Size:** 87 lines

```tsx
import { ArrowDown, Camera, ListChecks, ScanLine, Sparkles } from "lucide-react";

const STEPS = [
  {
    Icon: Camera,
    title: "1. Add your item",
    body: "Upload a photo, take one with your phone camera, or simply type what the item is.",
    tip: 'Example: "empty aerosol deodorant can"',
  },
  {
    Icon: ScanLine,
    title: "2. Press Analyze",
    body: "EcoLens reads the materials and picks one of five colour-coded disposal routes.",
    tip: "Works with or without an API key.",
  },
  {
    Icon: ListChecks,
    title: "3. Follow the plan",
    body: "Tick the prep steps, read the common mistake and try the upcycle idea.",
    tip: "All steps ticked = ready for the bin.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="mt-7 scroll-mt-24"
    >
      <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.04] p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              New here? Start in 3 steps
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-2.5 text-xl font-semibold tracking-tight text-white sm:text-2xl"
            >
              Confused about a bin? Just ask EcoLens.
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
              No account details needed, no guessing. Add any item — a greasy box, a dead charger,
              a mystery can — and get a clear answer in seconds.
            </p>
          </div>
          <a
            href="#scanner"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-3.5 py-2 text-xs font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-300 hover:to-teal-300"
          >
            Start scanning
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <ol className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.Icon;
            return (
              <li
                key={step.title}
                className="relative flex flex-col rounded-xl border border-white/10 bg-slate-950/50 p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-[13px] font-semibold text-white">{step.title}</h3>
                  <span className="ml-auto text-[10px] font-bold tabular-nums text-emerald-300/80">
                    0{index + 1}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-400">{step.body}</p>
                <p className="mt-2.5 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5 text-[10px] leading-relaxed text-slate-400">
                  {step.tip}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
```

## src/components/InstallPrompt.tsx

**Role:** PWA install banner (beforeinstallprompt + iOS hint).  
**Size:** 172 lines

```tsx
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
```

## src/components/Login.tsx

**Role:** Local demo sign-in / create account / guest screen.  
**Size:** 391 lines

```tsx
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  Lock,
  Mail,
  Recycle,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import type { UserProfile } from "../types/auth";
import { deriveNameFromEmail } from "../utils/auth";

interface LoginProps {
  onAuthenticated: (user: UserProfile) => void;
}

type Mode = "signin" | "signup";

const HIGHLIGHTS = [
  "Scan any item with your camera — Gemini reads the materials",
  "Colour-coded bin answers with a step-by-step prep plan",
  "Works fully offline with the built-in fallback engine",
];

const BIN_SWATCHES = [
  { label: "Recycle", className: "bg-blue-500" },
  { label: "Compost", className: "bg-emerald-500" },
  { label: "E-Waste", className: "bg-amber-500" },
  { label: "Trash", className: "bg-slate-500" },
];

export default function Login({ onAuthenticated }: LoginProps) {
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setFormError(null);
  }

  function finish(user: UserProfile) {
    setSubmitting(true);
    // Small, honest "signing in" beat so the transition never feels broken.
    timerRef.current = window.setTimeout(() => {
      setSubmitting(false);
      onAuthenticated(user);
    }, 550);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const cleanName = name.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail);

    if (mode === "signup" && cleanName.length < 2) {
      setFormError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!emailValid) {
      setFormError("Please enter a valid email address, e.g. you@example.com.");
      return;
    }
    if (password.length < 6) {
      setFormError("Password must be at least 6 characters long.");
      return;
    }

    setFormError(null);
    finish({
      name:
        mode === "signup"
          ? cleanName.slice(0, 60)
          : cleanName.length >= 2
            ? cleanName.slice(0, 60)
            : deriveNameFromEmail(cleanEmail),
      email: cleanEmail.slice(0, 120),
      joinedAt: Date.now(),
    });
  }

  function handleGuest() {
    if (submitting) return;
    setFormError(null);
    finish({
      name: "Eco Guest",
      email: "guest@ecolens.local",
      joinedAt: Date.now(),
    });
  }

  const submitLabel = mode === "signin" ? "Sign in to EcoLens" : "Create my account";

  return (
    <main className="relative flex min-h-[100dvh] items-center justify-center px-4 py-10 sm:px-6">
      <div className="app-aurora pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="bg-grid absolute inset-0 opacity-70" />
        <div className="absolute -top-40 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="glass grid w-full max-w-5xl overflow-hidden rounded-3xl lg:grid-cols-[1.05fr_1fr]">
        {/* Brand / marketing panel */}
        <aside className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-gradient-to-br from-emerald-500/15 via-slate-900/40 to-teal-500/10 p-9 lg:flex">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-emerald-950 shadow-lg shadow-emerald-500/25">
                <Leaf className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="text-base font-semibold tracking-tight text-white">
                  EcoLens <span className="text-emerald-300">AI</span>
                </p>
                <p className="text-[11px] text-slate-400">Waste intelligence, instantly</p>
              </div>
            </div>

            <h2 className="mt-10 text-3xl font-semibold leading-tight tracking-tight text-white">
              Stop guessing.
              <br />
              <span className="bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                Start sorting right.
              </span>
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
              Sign in to track your impact, keep your scan history and get instant bin guidance for
              any item.
            </p>

            <ul className="mt-7 space-y-3">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <Sparkles
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Five colour-coded routes
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {BIN_SWATCHES.map((bin) => (
                <span
                  key={bin.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300"
                >
                  <span className={`h-2 w-2 rounded-full ${bin.className}`} aria-hidden="true" />
                  {bin.label}
                </span>
              ))}
            </div>
          </div>
        </aside>

        {/* Auth panel */}
        <section className="p-6 sm:p-9" aria-labelledby="login-heading">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-emerald-950">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-base font-semibold tracking-tight text-white">
              EcoLens <span className="text-emerald-300">AI</span>
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-white/10 bg-slate-950/50 p-1">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              aria-pressed={mode === "signin"}
              className={[
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                mode === "signin"
                  ? "bg-emerald-400 text-emerald-950 shadow"
                  : "text-slate-400 hover:text-slate-200",
              ].join(" ")}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              aria-pressed={mode === "signup"}
              className={[
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                mode === "signup"
                  ? "bg-emerald-400 text-emerald-950 shadow"
                  : "text-slate-400 hover:text-slate-200",
              ].join(" ")}
            >
              Create account
            </button>
          </div>

          <h1
            id="login-heading"
            className="mt-5 text-2xl font-semibold tracking-tight text-white"
          >
            {mode === "signin" ? "Welcome back 🌿" : "Join EcoLens AI"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {mode === "signin"
              ? "Sign in to continue sorting smarter."
              : "Create a local demo account in seconds."}
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
            {mode === "signup" ? (
              <div>
                <label
                  htmlFor="login-name"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="login-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={submitting}
                    placeholder="Rishi Sharma"
                    maxLength={60}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-9 pr-3 text-base text-slate-100 placeholder:text-slate-500 transition focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60 sm:text-sm"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={submitting}
                  placeholder="you@example.com"
                  maxLength={120}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-9 pr-3 text-base text-slate-100 placeholder:text-slate-500 transition focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">
                  Password
                </label>
                <span className="text-[10px] text-slate-500">min 6 characters</span>
              </div>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={submitting}
                  placeholder="••••••••"
                  maxLength={64}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-9 pr-11 text-base text-slate-100 placeholder:text-slate-500 transition focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 disabled:opacity-60 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  disabled={submitting}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-slate-200 disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {formError ? (
              <p
                role="alert"
                className="rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200"
              >
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2.5 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-300 hover:to-teal-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing you in…
                </>
              ) : (
                <>
                  {submitLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
            <span className="text-[10px] uppercase tracking-widest text-slate-500">or</span>
            <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={handleGuest}
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-200 disabled:opacity-60"
          >
            <Recycle className="h-4 w-4" aria-hidden="true" />
            Continue as guest
          </button>

          <p className="mt-4 flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/70" aria-hidden="true" />
            Demo login: your details stay in this browser only. Passwords are never stored or sent
            anywhere.
          </p>
        </section>
      </div>
    </main>
  );
}
```

## src/components/GeminiSettings.tsx

**Role:** AI Settings modal - add, replace or remove a Gemini key.  
**Size:** 227 lines

```tsx
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  clearStoredKey,
  getEffectiveKey,
  keySource,
  loadStoredKey,
  saveStoredKey,
} from "../utils/geminiKey";

interface GeminiSettingsProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Beginner-friendly panel that lets the user switch the app from Demo mode to
 * real Gemini vision. The key is stored only in this browser's localStorage.
 */
export default function GeminiSettings({ open, onClose }: GeminiSettingsProps) {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [source, setSource] = useState(() => keySource());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setValue(loadStoredKey());
    setStatus("idle");
    setSource(keySource());
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const configured = getEffectiveKey().length > 0;

  function handleSave() {
    const trimmed = value.trim();
    if (trimmed.length < 20) {
      setStatus("error");
      return;
    }
    setStatus("saving");
    const ok = saveStoredKey(trimmed);
    if (!ok) {
      setStatus("error");
      return;
    }
    setSource(keySource());
    setStatus("saved");
    window.setTimeout(() => {
      setStatus((current) => (current === "saved" ? "idle" : current));
      onClose();
    }, 700);
  }

  function handleClear() {
    clearStoredKey();
    setValue("");
    setSource(keySource());
    setStatus("idle");
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gemini-settings-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="glass animate-fade-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-white/10 p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-emerald-950 shadow-lg shadow-emerald-500/25">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="gemini-settings-title" className="text-base font-semibold text-white">
                Connect live Gemini AI
              </h2>
              <p className="text-[11px] text-slate-400">Use your own free Google AI Studio key</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI settings"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span
            className={[
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1",
              configured
                ? "bg-emerald-500/10 text-emerald-300 ring-emerald-400/25"
                : "bg-amber-500/10 text-amber-300 ring-amber-400/25",
            ].join(" ")}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {configured ? "Live Gemini ready" : "Demo mode"}
          </span>
          {source !== "none" ? (
            <span className="text-[10px] text-slate-400">
              {source === "user" ? "Saved on this device" : "Built into this app"}
            </span>
          ) : null}
        </div>

        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-medium text-slate-300">Gemini API key</span>
          <div className="relative">
            <input
              ref={inputRef}
              type={show ? "text" : "password"}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setStatus("idle");
              }}
              placeholder="AIza... or AQ..."
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-3 pr-11 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
            />
            <button
              type="button"
              onClick={() => setShow((current) => !current)}
              aria-label={show ? "Hide key" : "Show key"}
              className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
            >
              {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </label>

        {status === "error" ? (
          <p role="alert" className="mt-2 rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-[11px] text-rose-200">
            That key looks too short. Paste the full key from Google AI Studio (it usually starts
            with <span className="font-mono">AIza</span> or <span className="font-mono">AQ.</span>).
          </p>
        ) : null}
        {status === "saved" ? (
          <p className="mt-2 flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-[11px] text-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Saved. Live Gemini is on for this device.
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={status === "saving"}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2.5 text-sm font-bold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:from-emerald-300 hover:to-teal-300 disabled:opacity-70"
          >
            {status === "saving" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {status === "saving" ? "Saving…" : "Save key & go live"}
          </button>
          {loadStoredKey() ? (
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
          ) : null}
        </div>

        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noreferrer"
          className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-semibold text-emerald-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10"
        >
          Get a free key from Google AI Studio
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-white/5 bg-slate-950/40 px-3 py-2.5 text-[10px] leading-relaxed text-slate-400">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/70" aria-hidden="true" />
          <span>
            Your key is saved only in this browser and sent straight to Google — never to any other
            server. On a shared device, use <strong className="text-slate-300">Remove</strong> when
            you are done.
          </span>
        </div>
      </div>
    </div>
  );
}
```

## src/components/ShareApp.tsx

**Role:** Share & install card - always shows the one permanent Netlify link.  
**Size:** 220 lines

```tsx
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
```

## src/components/ErrorBoundary.tsx

**Role:** Top-level crash guard so the UI never goes blank.  
**Size:** 99 lines

```tsx
import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw, Leaf, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Top-level safety net. If any render throws, users see a recoverable,
 * on-brand panel instead of a white screen.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : "An unexpected error occurred.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[EcoLens] UI crash caught by boundary:", error, info.componentStack);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, message: "" });
  };

  private handleReload = (): void => {
    try {
      window.location.reload();
    } catch {
      this.handleRetry();
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16">
        <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-black/40">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25">
              <Leaf className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">EcoLens AI</p>
              <p className="text-xs text-slate-400">Crash guard engaged</p>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/10 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
            <div>
              <h1 className="text-base font-semibold text-amber-100">Something broke in the interface</h1>
              <p className="mt-1 text-sm text-amber-200/80">
                Your scan history is safe in this browser. Try again, or reload the page.
              </p>
              {this.state.message ? (
                <p className="mt-2 break-words font-mono text-[11px] text-amber-200/60">
                  {this.state.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reload page
            </button>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
```

---

# 3. AI + data services

## src/services/geminiService.ts

**Role:** Real Gemini 3.5 Flash Lite call: schema, timeout, JSON parsing, normalisation.  
**Size:** 326 lines

```ts
import { GoogleGenAI, ThinkingLevel, Type, type Part, type Schema } from "@google/genai";
import { fallbackAnalyze } from "./fallbackAnalysis";
import {
  DISPOSAL_CATEGORIES,
  type AnalysisOutcome,
  type DisposalCategory,
  type ScanImagePayload,
  type WasteAnalysisResult,
} from "../types/waste";
import { getEffectiveKey } from "../utils/geminiKey";

export const GEMINI_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 30_000;
const MAX_DESCRIPTION_LENGTH = 600;

const MISSING_KEY_NOTICE =
  "Demo Fallback Mode — open AI Settings and add your free Gemini API key to switch on live vision analysis.";

// ---------------------------------------------------------------------------
// Gemini request definition
// ---------------------------------------------------------------------------

const SYSTEM_INSTRUCTION = `You are EcoLens AI, a meticulous municipal waste-sorting expert with broad knowledge of household materials, packaging, electronics, hazardous waste and recycling systems (including typical Indian municipal practice).

You receive a photo of a waste item and/or a short description. Identify the item and its materials, then give the safest, most practical disposal route for a normal household.

IDENTIFICATION RULES
1. Always commit to a best identification. Never answer "unknown", "unidentified" or "cannot tell". If the photo is partial, blurry or ambiguous, name the most likely item family (e.g. "plastic food container", "small electronic device") and lower the confidence score instead.
2. Use every clue: shape, colour, label text, recycling code, material texture and the wording of the description.
3. If the description names several items, analyse the most hazardous or bulkiest one first; mention the others only when their route differs.
4. Common items you must recognise (non-exhaustive):
   - Packaging: PET/HDPE/PP bottles, shampoo and detergent bottles, milk and juice pouches, tetra cartons, chip and biscuit pouches, cling film, bubble wrap, styrofoam, paper cups and plates, pizza boxes, aluminium foil and trays, glass jars and bottles, tin and aluminium cans, cardboard, newspapers.
   - Organics: vegetable and fruit peels, cooked food, tea leaves and tea bags, coffee grounds, eggshells, garden leaves, flowers, coconut shells, bones, dairy.
   - Paper: office paper, envelopes, magazines, books, tissues, napkins, paper towels, receipts, wet wipes.
   - E-waste: phones, laptops, tablets, chargers and cables, headphones, remotes, keyboards, mice, printers, ink cartridges, CDs/DVDs, power banks, batteries, bulbs, tube lights, small appliances.
   - Hazardous: paints, solvents, pesticides, motor oil, bleach, acids, aerosols, lighters, mercury thermometers, fluorescent tubes, nail polish, mosquito-repellent refills, sharps and medicines.
   - Textiles and bulky: clothes, shoes, bags, belts, toys, furniture, mattresses, carpets, curtains, umbrellas, helmets.
   - Sanitary and personal: sanitary pads and tampons, diapers, masks, gloves, bandages, cotton buds, razors and blades, pens and markers, cosmetics.

CATEGORY RULES (pick exactly one)
- "Recycle": clean rigid plastic containers, glass bottles and jars, metal cans, clean dry paper and cardboard.
- "Compost": food scraps, garden waste and other organic material.
- "Landfill / Trash": genuinely non-recyclable or contaminated items (soiled paper, multi-layer film, foam, ceramics, sanitary waste, used tissues).
- "E-Waste / Hazardous": anything with a battery, plug, circuit, mercury, chemical, gas or medical risk.
- "Special Drop-Off": items that need a dedicated collection point (textiles, bulky goods, soft plastics, cartons, medicines, paint, batteries, tyres, sharps) when they are not accepted curbside.

CONTAMINATION AND SAFETY
- Grease-soaked paper, poly-lined cups, metallised pouches and multi-layer packaging are usually NOT recyclable.
- Batteries, aerosols, chemicals, sharps and electronics are NEVER curbside trash.
- If an item is partly recyclable and partly not, use the dominant/bulkiest component for disposalCategory and explain the split in actionSteps.

OUTPUT RULES
- actionSteps: 3 to 4 short imperative sentences (max ~20 words each) with real preparation (empty, rinse, flatten, remove lid, tape terminals, bag sharps).
- commonMistake: the single most damaging wrong action people take with this item.
- upcycleIdea: one realistic reuse, repair or waste-reduction tip.
- co2SavedKg: realistic estimate 0-50 kg CO2e avoided by correct handling instead of landfilling.
- confidence: honest integer 0-100; use below 70 only when the item is genuinely ambiguous.
- Never invent a brand or a facility. If local rules vary, choose the safest universal route and mention the drop-off in actionSteps.
- Reply with a single JSON object matching the schema. No markdown, no commentary.`;

const WASTE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    itemName: {
      type: Type.STRING,
      description: "Concise common name of the item, max 8 words.",
    },
    materialsDetected: {
      type: Type.ARRAY,
      description: "Visible or clearly implied materials, 1-6 short labels.",
      items: { type: Type.STRING },
    },
    disposalCategory: {
      type: Type.STRING,
      description: "The single best disposal route for the dominant material.",
      format: "enum",
      enum: DISPOSAL_CATEGORIES,
    },
    confidence: {
      type: Type.NUMBER,
      description: "Integer 0-100 reflecting identification certainty.",
    },
    actionSteps: {
      type: Type.ARRAY,
      description: "3-4 short, practical preparation/disposal steps.",
      items: { type: Type.STRING },
    },
    commonMistake: {
      type: Type.STRING,
      description: "The most common harmful mistake people make with this item.",
    },
    upcycleIdea: {
      type: Type.STRING,
      description: "One creative reuse, repair or reduction idea.",
    },
    co2SavedKg: {
      type: Type.NUMBER,
      description: "Estimated kg CO2e avoided by correct disposal, 0-50.",
    },
  },
  required: [
    "itemName",
    "materialsDetected",
    "disposalCategory",
    "confidence",
    "actionSteps",
    "commonMistake",
    "upcycleIdea",
    "co2SavedKg",
  ],
  propertyOrdering: [
    "itemName",
    "materialsDetected",
    "disposalCategory",
    "confidence",
    "actionSteps",
    "commonMistake",
    "upcycleIdea",
    "co2SavedKg",
  ],
};

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

let cachedClient: GoogleGenAI | null = null;
let cachedKey = "";

function getClient(): GoogleGenAI | null {
  const key = getEffectiveKey();
  if (!key) return null;
  if (cachedClient && cachedKey === key) return cachedClient;
  try {
    cachedClient = new GoogleGenAI({ apiKey: key });
    cachedKey = key;
    return cachedClient;
  } catch (error) {
    console.warn("[EcoLens] Could not initialise Gemini client:", error);
    return null;
  }
}

function buildUserPrompt(description: string): string {
  const context = description ? `User context: "${description}".` : "No text description was provided.";
  return `Analyse the waste item shown in the image.
${context}
Identify the dominant material and give the safest real-world disposal route for a household. If the image is partial or blurry, still give your best identification (never "unknown") and lower the confidence. Keep every step practical.`;
}

function buildTextPrompt(description: string): string {
  return `Analyse this waste item for household disposal: "${description}".
Identify the most likely item and material from the description, even if the wording is informal or misspelled. If it names several items or ambiguous packaging, choose the most hazardous or bulkiest component, give the safest universal route (mention a drop-off where needed), and lower the confidence when unsure. Never reply "unknown".`;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("The model took too long to answer.")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function describeError(error: unknown): string {
  const message = error instanceof Error ? error.message : "unknown network error";
  return message.replace(/\s+/g, " ").slice(0, 140);
}

// ---------------------------------------------------------------------------
// Response parsing + validation
// ---------------------------------------------------------------------------

function parseJsonObject(raw: string): Record<string, unknown> {
  const withoutFences = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  const start = withoutFences.indexOf("{");
  const end = withoutFences.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Gemini returned no JSON object.");
  }
  const parsed: unknown = JSON.parse(withoutFences.slice(start, end + 1));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Gemini returned an unexpected JSON shape.");
  }
  return parsed as Record<string, unknown>;
}

const asText = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

const asTextList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.map(asText).filter((entry) => entry.length > 0)
    : [];

const isCategory = (value: unknown): value is DisposalCategory =>
  typeof value === "string" && DISPOSAL_CATEGORIES.includes(value as DisposalCategory);

/**
 * Merge a (possibly incomplete) model response with a trusted fallback.
 * The UI always receives a fully populated, correctly typed object.
 */
function normaliseResult(raw: Record<string, unknown>, fallback: WasteAnalysisResult): WasteAnalysisResult {
  const itemName = asText(raw.itemName).slice(0, 90) || fallback.itemName;
  const materials = asTextList(raw.materialsDetected).slice(0, 6);
  const steps = asTextList(raw.actionSteps).slice(0, 4);

  const confidenceNumber = Number(raw.confidence);
  const confidence = Number.isFinite(confidenceNumber)
    ? Math.min(100, Math.max(0, Math.round(confidenceNumber)))
    : fallback.confidence;

  const co2Number = Number(raw.co2SavedKg);
  const co2SavedKg = Number.isFinite(co2Number) && co2Number >= 0
    ? Math.min(500, Math.round(co2Number * 100) / 100)
    : fallback.co2SavedKg;

  return {
    itemName,
    materialsDetected: materials.length > 0 ? materials : [...fallback.materialsDetected],
    disposalCategory: isCategory(raw.disposalCategory)
      ? raw.disposalCategory
      : fallback.disposalCategory,
    confidence,
    actionSteps: steps.length >= 2 ? steps : [...fallback.actionSteps],
    commonMistake: asText(raw.commonMistake) || fallback.commonMistake,
    upcycleIdea: asText(raw.upcycleIdea) || fallback.upcycleIdea,
    co2SavedKg,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface AnalyzeRequest {
  image?: ScanImagePayload;
  description?: string;
}

export async function analyzeWaste({ image, description }: AnalyzeRequest): Promise<AnalysisOutcome> {
  const cleanDescription = (description ?? "").trim().slice(0, MAX_DESCRIPTION_LENGTH);
  const fallback = fallbackAnalyze(cleanDescription);

  if (!image && cleanDescription.length < 2) {
    return {
      result: fallback,
      source: "fallback",
      notice: "Add a photo or a short description before scanning.",
    };
  }

  const client = getClient();
  if (!client) {
    // Tiny delay keeps the scanning animation legible in demo mode.
    await delay(750);
    return { result: fallback, source: "fallback", notice: MISSING_KEY_NOTICE };
  }

  const parts: Part[] = [];
  if (image) {
    parts.push({ inlineData: { mimeType: image.mimeType, data: image.base64 } });
  }
  parts.push({ text: image ? buildUserPrompt(cleanDescription) : buildTextPrompt(cleanDescription) });

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: "user", parts }],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: WASTE_SCHEMA,
          temperature: 0.35,
          topP: 0.9,
          maxOutputTokens: 2048,
          // Flash-Lite rejects thinkingBudget:0; LOW keeps vision scans ~1–3s.
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      REQUEST_TIMEOUT_MS,
    );

    let rawText = "";
    try {
      rawText = response.text?.trim() ?? "";
    } catch {
      rawText = "";
    }
    if (!rawText) throw new Error("Gemini returned an empty response.");

    const parsed = parseJsonObject(rawText);
    return {
      result: normaliseResult(parsed, fallback),
      source: "gemini",
      notice: null,
    };
  } catch (error) {
    console.warn("[EcoLens] Gemini analysis failed, using fallback:", error);
    return {
      result: fallback,
      source: "fallback",
      notice: `Live Gemini call failed (${describeError(error)}). Showing a demo fallback analysis.`,
    };
  }
}

// ---------------------------------------------------------------------------
// Deterministic offline fallback engine
// ---------------------------------------------------------------------------

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
```

## src/services/fallbackAnalysis.ts

**Role:** Deterministic offline engine used in demo mode / failures.  
**Size:** 1456 lines

```ts
import { samplePresets } from "../data/samplePresets";
import type { AnalysisOutcome, WasteAnalysisResult } from "../types/waste";

/**
 * Deterministic offline fallback engine.
 *
 * Deliberately dependency-free (no Gemini SDK) so it can ship in the app shell
 * and keep working in the single-file offline build, where the lazy Gemini
 * chunk is not available.
 *
 * The rule table below intentionally covers a broad spread of household waste:
 * packaging, organics, paper, e-waste, hazardous items, textiles, bulky goods,
 * sanitary waste and everyday odds and ends. Rules are evaluated top-to-bottom
 * and the first keyword hit wins, so specific items must sit above generic
 * catch-alls (e.g. "paper towel" before "paper", "medicine tablet" before the
 * electronics rule).
 */

function presetFallback(id: string): WasteAnalysisResult {
  const preset = samplePresets.find((entry) => entry.id === id);
  if (preset) return preset.fallback;
  return GENERIC_RESULT;
}

const GENERIC_RESULT: WasteAnalysisResult = {
  itemName: "Unidentified waste item",
  materialsDetected: ["Mixed / unknown materials"],
  disposalCategory: "Landfill / Trash",
  confidence: 55,
  actionSteps: [
    "Look for a recycling symbol with a number 1-7 and check your council's accepted list.",
    "If it is clean rigid plastic, metal, glass or dry paper, rinse it and use the recycling bin.",
    "If it is food-soiled, multi-layer or composite packaging, it usually belongs in general waste.",
    "For anything with a battery, plug, chemical or gas, use an e-waste or hazardous drop-off point.",
  ],
  commonMistake:
    "Don't guess-recycle mixed or food-soiled packaging — one contaminated item can spoil a whole bin load.",
  upcycleIdea:
    "Before binning anything, ask whether it can be repaired, refilled, donated or used to store something else.",
  co2SavedKg: 0.05,
};

interface FallbackRule {
  keywords: string[];
  result: WasteAnalysisResult;
}

const FALLBACK_RULES: FallbackRule[] = [
  // -------------------------------------------------------------------------
  // Demo presets (kept first so the showcase buttons stay consistent)
  // -------------------------------------------------------------------------
  {
    keywords: ["pizza box", "pizza"],
    result: presetFallback("greasy-pizza-box"),
  },
  {
    keywords: ["coffee cup", "paper cup", "takeaway cup", "tea cup", "disposable cup"],
    result: presetFallback("coffee-cup"),
  },
  {
    keywords: ["charger", "charging cable", "usb cable", "power cord", "cable", "wire"],
    result: presetFallback("phone-charger"),
  },
  {
    keywords: ["aerosol", "deodorant", "spray can", "hairspray", "body spray"],
    result: presetFallback("aerosol-can"),
  },

  // -------------------------------------------------------------------------
  // Batteries and small power cells
  // -------------------------------------------------------------------------
  {
    keywords: [
      "battery",
      "batteries",
      "lithium",
      "power bank",
      "powerbank",
      "button cell",
      "coin cell",
      "aa cell",
      "aaa cell",
      "9v",
    ],
    result: {
      itemName: "Used battery",
      materialsDetected: ["Lithium / alkaline cell", "Steel casing", "Electrolyte"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 99,
      actionSteps: [
        "Tape both terminals with clear tape to stop accidental sparks.",
        "Bag each battery separately or keep it in a non-metal container.",
        "Drop it at a battery bin, e-waste centre or participating retailer.",
        "Store swollen or leaking batteries in a fire-safe spot away from paper.",
      ],
      commonMistake:
        "Never put batteries in household trash or recycling — they start fires in collection trucks and sorting plants.",
      upcycleIdea:
        "Switch to rechargeable AA/AAA cells and a solar charger to cut single-use battery waste by roughly 90%.",
      co2SavedKg: 0.9,
    },
  },

  // -------------------------------------------------------------------------
  // Lamps and lighting
  // -------------------------------------------------------------------------
  {
    keywords: ["light bulb", "bulb", "cfl", "tube light", "tube lamp", "led lamp", "led bulb", "fluorescent"],
    result: {
      itemName: "Light bulb (CFL / LED)",
      materialsDetected: ["Glass", "Metal base", "Electronic driver", "Trace mercury (CFL)"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 93,
      actionSteps: [
        "Handle the bulb by the base — never squeeze the glass.",
        "Check the label: CFLs contain mercury and must never be thrown in trash.",
        "Take CFLs and LED bulbs to an e-waste or hardware-store take-back point.",
        "Wrap a broken CFL in a sealed bag and ventilate the room for 15 minutes.",
      ],
      commonMistake:
        "Don't put CFL bulbs in the glass recycling bin — they break easily and contaminate the glass stream with mercury.",
      upcycleIdea:
        "Replace old bulbs with high-efficiency LEDs and keep working spares for a local repair café.",
      co2SavedKg: 0.6,
    },
  },

  // -------------------------------------------------------------------------
  // E-waste: specific devices before the broad electronics catch-all
  // -------------------------------------------------------------------------
  {
    keywords: ["fridge", "refrigerator", "washing machine", "air conditioner", "air conditioner", "microwave", "oven", "dishwasher", "geyser", "water heater"],
    result: {
      itemName: "Large household appliance",
      materialsDetected: ["Steel body", "Compressor / motor", "Circuit board", "Refrigerant gas"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 97,
      actionSteps: [
        "Unplug the appliance and remove food or water so it can be moved safely.",
        "Do not puncture the cooling circuit or remove the compressor yourself.",
        "Book a manufacturer take-back or a certified e-waste recycler for pickup.",
        "Ask the recycler for a chain-of-custody receipt for the refrigerant recovery.",
      ],
      commonMistake:
        "Don't hand appliances to informal scrap dealers who vent refrigerant gas — it is thousands of times worse for the climate than CO2.",
      upcycleIdea:
        "If it still works, sell or donate it; a working appliance displaces a brand-new purchase and its manufacturing emissions.",
      co2SavedKg: 25,
    },
  },
  {
    keywords: ["vape", "e-cigarette", "ecigarette", "vaping", "pod device"],
    result: {
      itemName: "Vape / e-cigarette",
      materialsDetected: ["Lithium battery", "Plastic body", "Nicotine liquid", "Metal coil"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 98,
      actionSteps: [
        "Never charge, puncture or crush a used vape — the battery can ignite.",
        "Keep it upright and sealed so leftover nicotine liquid cannot leak.",
        "Take it to a vape retailer or e-waste drop-off that accepts nicotine devices.",
        "Do not put it in household trash, recycling or a compost bin.",
      ],
      commonMistake:
        "Don't throw vapes in the bin — hidden lithium cells cause fires in garbage trucks and landfill sites.",
      upcycleIdea:
        "Choose refillable devices over disposable pods, and return spent pods to the retailer's take-back scheme.",
      co2SavedKg: 0.4,
    },
  },
  {
    keywords: ["cd", "dvd", "blu-ray", "disc", "optical disc"],
    result: {
      itemName: "CD / DVD disc",
      materialsDetected: ["Polycarbonate plastic", "Aluminium reflective layer", "Dye"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 92,
      actionSteps: [
        "Wipe the disc clean and keep it in its case if it still plays.",
        "Scratch out or shred any disc holding personal data before disposal.",
        "Take discs and cases to an e-waste or media-recycling drop-off.",
        "Donate playable films, music and software to libraries or charity shops.",
      ],
      commonMistake:
        "Don't put discs in curbside paper or plastic recycling — the mixed polycarbonate and metal layer is not accepted there.",
      upcycleIdea:
        "Reuse discs as coasters, garden bird deterrents or craft mobiles before recycling them.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["ink cartridge", "toner", "printer cartridge", "inkjet", "laser toner"],
    result: {
      itemName: "Printer ink or toner cartridge",
      materialsDetected: ["Plastic housing", "Residual ink / toner powder", "Metal contacts", "Foam"],
      disposalCategory: "Special Drop-Off",
      confidence: 94,
      actionSteps: [
        "Seal the cartridge in a bag so residual ink or toner cannot leak.",
        "Do not open or blow out toner powder — it irritates lungs and stains everything.",
        "Use the manufacturer or office-supply take-back scheme for cartridges.",
        "Keep the cartridge upright during transport to avoid spills.",
      ],
      commonMistake:
        "Don't put cartridges in general waste — leftover ink contaminates recycling and toner powder is a respiratory hazard.",
      upcycleIdea:
        "Use refill kits or high-yield cartridges, and print double-sided to cut cartridge turnover.",
      co2SavedKg: 0.5,
    },
  },
  {
    keywords: ["printer", "scanner", "fax machine", "photocopier"],
    result: {
      itemName: "Printer / scanner",
      materialsDetected: ["Circuit boards", "Plastic casing", "Metal frame", "Ink residue"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 96,
      actionSteps: [
        "Remove and bag any ink or toner cartridges separately.",
        "Unplug it, and if possible remove the power cable for separate e-waste recycling.",
        "Wipe stored documents or reset the device before handing it over.",
        "Take it to an e-waste centre or manufacturer take-back program.",
      ],
      commonMistake:
        "Don't put printers in the recycling bin — mixed plastics, metal and electronics need dedicated e-waste processing.",
      upcycleIdea:
        "Donate a working printer to a school or repair café; simple maintenance often revives a 'broken' unit.",
      co2SavedKg: 8,
    },
  },
  {
    keywords: ["keyboard", "mouse", "remote control", "remote", "game controller", "joystick"],
    result: {
      itemName: "Small electronic peripheral",
      materialsDetected: ["ABS plastic", "Circuit board", "Rubber contacts", "Batteries"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 95,
      actionSteps: [
        "Remove and tape any AA/AAA batteries before disposal.",
        "Check whether it still works — peripherals are often repairable.",
        "Wipe pairing data where the device stores it.",
        "Drop it at an e-waste point or a repair/reuse shop.",
      ],
      commonMistake:
        "Don't bin peripherals with batteries still inside — leaking cells corrode the device and can spark in trucks.",
      upcycleIdea:
        "Clean sticky keys with isopropyl alcohol or donate spare peripherals to a local computer refurbisher.",
      co2SavedKg: 1.2,
    },
  },
  {
    keywords: ["headphone", "earphone", "earbud", "airpod", "headset"],
    result: {
      itemName: "Headphones / earbuds",
      materialsDetected: ["Plastic", "Copper wiring", "Lithium battery (wireless)", "Foam pads"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 95,
      actionSteps: [
        "Remove silicone tips and foam pads and bin them separately.",
        "Do not crush or puncture wireless earbuds — they contain tiny batteries.",
        "Check for a manufacturer or retailer take-back scheme.",
        "Drop wired and wireless models at an e-waste collection point.",
      ],
      commonMistake:
        "Don't put wireless earbuds in the bin — the coin-cell battery inside can short and ignite in a garbage truck.",
      upcycleIdea:
        "Replace worn ear pads instead of the whole headset, and pass working spares to a repair café.",
      co2SavedKg: 0.8,
    },
  },
  {
    keywords: ["phone", "laptop", "tablet", "ipad", "computer", "monitor", "tv", "television", "router", "modem", "hard drive", "ssd", "usb drive", "pen drive", "sim card", "memory card"],
    result: {
      itemName: "Small electronic device",
      materialsDetected: ["Circuit board", "Copper", "Plastics", "Lithium battery"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 96,
      actionSteps: [
        "Back up then factory-reset the device to wipe personal data.",
        "Remove and tape any removable battery terminals.",
        "Keep cables and chargers with the device — they are recycled together.",
        "Drop it at an e-waste centre or manufacturer take-back program.",
      ],
      commonMistake:
        "Don't put electronics in the blue bin — embedded lithium batteries can ignite and start recycling-truck fires.",
      upcycleIdea:
        "Donate working devices to refurbishers or schools; one refurbished laptop saves roughly 300 kg of CO2e.",
      co2SavedKg: 12,
    },
  },

  // -------------------------------------------------------------------------
  // Hazardous household chemicals and medical items
  // -------------------------------------------------------------------------
  {
    keywords: ["nail polish", "nail paint", "nail enamel", "acetone", "nail polish remover"],
    result: {
      itemName: "Nail polish / remover",
      materialsDetected: ["Solvent (acetone / ethyl acetate)", "Nitrocellulose", "Glass or plastic bottle"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 96,
      actionSteps: [
        "Keep the bottle capped and upright so solvent cannot evaporate or leak.",
        "Do not pour leftovers down the sink or drain.",
        "Take it to a household hazardous waste site on a cool day.",
        "Let an almost-empty bottle dry out fully before binning the packaging.",
      ],
      commonMistake:
        "Don't rinse wet polish down the drain — flammable solvents and microplastics reach rivers and treatment plants.",
      upcycleIdea:
        "Thin a thickened polish with a few drops of remover instead of replacing it, and store it away from heat.",
      co2SavedKg: 0.15,
    },
  },
  {
    keywords: ["mosquito repellent", "mosquito coil", "liquid vaporiser", "vaporiser refill", "repellent refill"],
    result: {
      itemName: "Mosquito repellent refill / coil",
      materialsDetected: ["Plastic bottle", "Chemical repellent", "Wick", "Ash (coils)"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 92,
      actionSteps: [
        "Let the refill bottle empty fully and keep the cap on.",
        "Do not burn or puncture the plastic bottle.",
        "Bag coils and ash after they cool completely.",
        "Take leftover liquid to a hazardous-waste point; bin the dry packaging.",
      ],
      commonMistake:
        "Don't dump leftover repellent liquid in the sink or garden — it is a pesticide that harms aquatic life.",
      upcycleIdea:
        "Use screens, nets and fans first, and refill vaporiser bottles where a refill pack is available.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["thermometer", "mercury", "blood pressure", "sphygmomanometer"],
    result: {
      itemName: "Mercury thermometer / medical device",
      materialsDetected: ["Glass", "Mercury", "Metal", "Plastic casing"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 97,
      actionSteps: [
        "If it is broken, do not touch the mercury — ventilate the room and use gloves.",
        "Seal any spill and the broken device in a labelled glass or plastic jar.",
        "Never vacuum or sweep mercury with a normal broom — it spreads vapour.",
        "Take it to a hazardous-waste or e-waste collection point.",
      ],
      commonMistake:
        "Never put mercury devices in the bin or pour mercury down a drain — it is a potent neurotoxin that persists.",
      upcycleIdea:
        "Switch to a digital thermometer and keep it calibrated instead of buying glass mercury units.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["medicine", "medication", "pill", "syringe", "pharmaceutical", "inhaler", "capsule", "painkiller", "antibiotic", "paracetamol", "tablet strip", "blister of tablets"],
    result: {
      itemName: "Unused medicine / medical item",
      materialsDetected: ["Active pharmaceutical ingredient", "Plastic packaging", "Foil blister"],
      disposalCategory: "Special Drop-Off",
      confidence: 98,
      actionSteps: [
        "Keep medicines in their original packaging with the label readable.",
        "Do not remove desiccant sachets or mix different medicines together.",
        "Take them to a pharmacy medicine take-back service.",
        "For sharps, use a rigid sharps container and a clinical waste service.",
      ],
      commonMistake:
        "Never flush medicines down the toilet or sink — active ingredients pass through treatment plants into rivers.",
      upcycleIdea:
        "Ask your pharmacist for only the quantity you need, and return leftovers instead of stockpiling them.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["paint", "chemical", "solvent", "pesticide", "insecticide", "motor oil", "engine oil", "antifreeze", "bleach", "ammonia", "acid", "drain cleaner", "turpentine", "thinner"],
    result: {
      itemName: "Household chemical",
      materialsDetected: ["Solvent / active chemical", "Plastic or metal container", "Hazard label"],
      disposalCategory: "Special Drop-Off",
      confidence: 99,
      actionSteps: [
        "Keep the product in its original labelled container with the lid tight.",
        "Never mix different chemicals together — reactions can be toxic.",
        "Transport upright in a crate and take it to a household hazardous waste site.",
        "Check for a local paint or chemical reuse scheme before disposal.",
      ],
      commonMistake:
        "Never pour chemicals down the drain, stormwater drain or into the ground — they contaminate waterways and soil.",
      upcycleIdea:
        "Buy only the quantity you need and share leftover paint with a community repair or reuse group.",
      co2SavedKg: 0.3,
    },
  },
  {
    keywords: ["blister pack", "pill pack", "tablet blister", "medicine strip"],
    result: {
      itemName: "Medicine blister pack",
      materialsDetected: ["PVC / aluminium foil", "Residual medicine", "Printing ink"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Make sure the blister is empty and no tablets remain.",
        "Return any leftover tablets to a pharmacy before binning the pack.",
        "Do not put mixed foil-plastic blisters in paper or plastic recycling.",
        "Place the empty pack in general waste, or a specialist blister scheme if available.",
      ],
      commonMistake:
        "Don't tip leftover pills into the bin or drain — return them to a pharmacy so they are destroyed safely.",
      upcycleIdea:
        "Ask for larger packs or loose tablets in reusable containers to cut blister-pack waste.",
      co2SavedKg: 0.02,
    },
  },

  // -------------------------------------------------------------------------
  // Containers and packaging (specific before generic)
  // -------------------------------------------------------------------------
  {
    keywords: ["tetra", "juice carton", "milk carton", "tetra pak", "tetrapak", "carton"],
    result: {
      itemName: "Multi-layer drink carton",
      materialsDetected: ["Paperboard", "Polyethylene film", "Aluminium foil"],
      disposalCategory: "Special Drop-Off",
      confidence: 86,
      actionSteps: [
        "Empty and rinse the carton, then flatten it.",
        "Check whether your council lists 'cartons' in curbside recycling.",
        "If not, take it to a supermarket or council carton drop-off point.",
        "Keep the plastic cap on only if your local scheme asks for it.",
      ],
      commonMistake:
        "Don't assume cartons are ordinary paper — the plastic-aluminium layer makes them non-recyclable at a standard paper mill.",
      upcycleIdea:
        "Rinse and cut cartons into seed trays or plant labels for the garden before recycling them.",
      co2SavedKg: 0.12,
    },
  },
  {
    keywords: ["glass bottle", "glass jar", "wine bottle", "beer bottle", "mason jar", "jam jar", "sauce jar", "pickle jar"],
    result: {
      itemName: "Glass jar / bottle",
      materialsDetected: ["Container glass", "Metal lid", "Paper label"],
      disposalCategory: "Recycle",
      confidence: 97,
      actionSteps: [
        "Empty and rinse the jar so no food residue remains.",
        "Remove the lid and recycle metal lids with metals, plastic lids with plastics.",
        "Leave labels on — they burn off during glass recycling.",
        "Drop it in the glass bank or curbside glass bin without breaking it.",
      ],
      commonMistake:
        "Don't put drinking glasses, mirrors or ceramics in glass recycling — their melting point differs and ruins new glass batches.",
      upcycleIdea:
        "Reuse jars for pantry storage, homemade pickles or as a zero-waste coffee keep-cup.",
      co2SavedKg: 0.45,
    },
  },
  {
    keywords: ["plastic bottle", "water bottle", "pet bottle", "drink bottle", "cola bottle", "soda bottle", "soft drink bottle"],
    result: {
      itemName: "Plastic drink bottle (PET #1)",
      materialsDetected: ["PET plastic", "HDPE/PP cap", "Glue residue"],
      disposalCategory: "Recycle",
      confidence: 98,
      actionSteps: [
        "Empty any leftover liquid and give the bottle a quick rinse.",
        "Squash it flat to save space in the collection bin.",
        "Keep the cap screwed on — modern sorting recovers caps with the bottle.",
        "Place it loose in the recycling bin, never inside a plastic bag.",
      ],
      commonMistake:
        "Don't leave sugary drinks sealed in the bottle — liquid and sugar contaminate the paper and plastics in the bin.",
      upcycleIdea:
        "Refill it a few times with tap water, then cut it into a self-watering planter for herbs.",
      co2SavedKg: 0.08,
    },
  },
  {
    keywords: ["shampoo bottle", "detergent bottle", "milk bottle", "conditioner bottle", "lotion bottle", "soap bottle", "cleaning bottle", "hdpe"],
    result: {
      itemName: "HDPE plastic bottle (#2)",
      materialsDetected: ["HDPE plastic", "PP cap", "Label adhesive", "Product residue"],
      disposalCategory: "Recycle",
      confidence: 95,
      actionSteps: [
        "Empty the bottle completely and rinse out sticky product.",
        "Remove the pump or spray trigger — those go in general waste.",
        "Leave the cap on and squash the bottle to save space.",
        "Put it loose in the recycling bin, never bagged.",
      ],
      commonMistake:
        "Don't recycle bottles full of product — leftover shampoo or detergent contaminates the plastic and the paper in the bin.",
      upcycleIdea:
        "Buy refill pouches or a large refill bottle and decant into a durable pump dispenser at home.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["yogurt", "yoghurt", "curd tub", "ice cream tub", "takeaway container", "food container", "plastic tub", "tupperware", "margarine tub"],
    result: {
      itemName: "Rigid plastic food tub (PP #5)",
      materialsDetected: ["Polypropylene", "PE lid", "Food residue", "Paper label"],
      disposalCategory: "Recycle",
      confidence: 92,
      actionSteps: [
        "Scrape out all food and rinse the tub until it no longer smells.",
        "Separate the lid if it is a different plastic and check local rules.",
        "Leave it un-nested so sorting machines can see each item.",
        "Put it loose in the recycling bin; compost food scraps separately.",
      ],
      commonMistake:
        "Don't recycle greasy, unwashed tubs — food residue is the number-one reason plastic loads get rejected.",
      upcycleIdea:
        "Reuse sturdy tubs for leftovers, small hardware or seed starting before recycling them.",
      co2SavedKg: 0.06,
    },
  },
  {
    keywords: ["plastic lid", "bottle cap", "jar lid", "plastic cap", "lids"],
    result: {
      itemName: "Plastic bottle cap / lid",
      materialsDetected: ["PP / HDPE plastic", "Silicone seal (some)"],
      disposalCategory: "Recycle",
      confidence: 85,
      actionSteps: [
        "Rinse off any sticky drink or food residue.",
        "Leave caps screwed onto their bottle where the scheme allows it.",
        "Loose caps can be collected in a bigger clear bottle for drop-off.",
        "Keep metal lids separate and recycle them with metals.",
      ],
      commonMistake:
        "Don't scatter loose caps in the bin — small items fall through sorting screens and end up in landfill or waterways.",
      upcycleIdea:
        "Collect caps for a local bottle-cap mural or craft project instead of letting them go to waste.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["aluminium foil", "aluminum foil", "foil tray", "foil wrap", "tin foil", "foil"],
    result: {
      itemName: "Aluminium foil / tray",
      materialsDetected: ["Aluminium", "Food residue", "Coatings"],
      disposalCategory: "Recycle",
      confidence: 84,
      actionSteps: [
        "Rinse off food and flatten the foil into a ball about the size of a tennis ball.",
        "Small foil scraps fall through sorting screens, so always ball them up.",
        "Keep heavily food-caked foil out of recycling if it cannot be cleaned.",
        "Check whether your council takes foil with cans or at a drop-off.",
      ],
      commonMistake:
        "Don't put loose foil sheets in the bin — they blow away at landfill and jam sorting equipment.",
      upcycleIdea:
        "Reuse clean foil a few times to cover bowls, then ball it up for recycling.",
      co2SavedKg: 0.12,
    },
  },
  {
    keywords: ["soda can", "beer can", "tin can", "metal can", "steel can", "aluminium can", "aluminum can", "food can", "beverage can"],
    result: {
      itemName: "Metal food or drink can",
      materialsDetected: ["Aluminium / steel", "Food residue", "Plastic liner"],
      disposalCategory: "Recycle",
      confidence: 98,
      actionSteps: [
        "Empty the can completely and rinse off sticky residue.",
        "Leave the pull tab attached so it is recycled with the can.",
        "Do not crush sharp cans by hand — use a can crusher or leave them whole.",
        "Place loose in the recycling bin, not in a plastic bag.",
      ],
      commonMistake:
        "Don't put half-full cans or aerosol cans in metal recycling — liquids and pressurised gas are a safety hazard.",
      upcycleIdea:
        "Turn a clean can into a pencil holder or a DIY lantern; recycling one can saves enough energy to run a TV for 3 hours.",
      co2SavedKg: 0.15,
    },
  },
  {
    keywords: ["newspaper", "magazine", "book", "notebook", "office paper", "envelope", "paper bag", "junk mail", "catalogue", "brochure"],
    result: {
      itemName: "Paper / printed material",
      materialsDetected: ["Paper fibres", "Printing ink", "Staples / adhesive"],
      disposalCategory: "Recycle",
      confidence: 94,
      actionSteps: [
        "Keep the paper clean and dry — no food or water damage.",
        "Remove plastic wrap, CDs and thick binders first.",
        "Flatten and place loose in the recycling bin.",
        "Donate readable books and magazines instead of recycling them.",
      ],
      commonMistake:
        "Don't recycle wet, greasy or shredded paper — soiled and loose fibres clog sorting and cannot be repulped.",
      upcycleIdea:
        "Pass books and magazines to a library, school or street library before recycling them.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["cardboard", "shipping box", "packaging box", "cereal box", "corrugated", "carton box"],
    result: {
      itemName: "Cardboard packaging",
      materialsDetected: ["Paper fibres", "Printing ink", "Adhesive tape"],
      disposalCategory: "Recycle",
      confidence: 96,
      actionSteps: [
        "Remove tape, plastic windows and polystyrene inserts.",
        "Keep the cardboard clean and dry — no grease or food stains.",
        "Flatten boxes so they fit through the sorting machinery.",
        "Place loose in the recycling bin, not stacked beside it.",
      ],
      commonMistake:
        "Don't recycle wet or greasy cardboard — soiled fibres cannot be repulped and can contaminate clean paper.",
      upcycleIdea:
        "Use clean boxes for moving, storage or as carbon-rich 'browns' in a compost pile.",
      co2SavedKg: 0.25,
    },
  },
  {
    keywords: ["paper towel", "kitchen roll", "tissue", "napkin", "serviette", "toilet paper", "tissue paper"],
    result: {
      itemName: "Used paper towel / tissue",
      materialsDetected: ["Short paper fibres", "Water", "Food or body residue"],
      disposalCategory: "Landfill / Trash",
      confidence: 90,
      actionSteps: [
        "Keep clean, dry tissues aside for composting if your bin accepts them.",
        "Bag soiled tissues with general waste so they do not scatter.",
        "Never put used tissues in the paper recycling bin.",
        "For spills, use a cloth you can wash instead of disposables.",
      ],
      commonMistake:
        "Don't put used tissues or paper towels in paper recycling — short, wet, soiled fibres cannot be repulped.",
      upcycleIdea:
        "Switch to washable cloths for spills; one cloth replaces hundreds of paper towels a year.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["receipt", "till slip", "atm slip", "thermal paper"],
    result: {
      itemName: "Thermal paper receipt",
      materialsDetected: ["Thermal-coated paper", "BPA / BPS coating", "Ink"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Check whether the receipt is printed on shiny thermal paper — most are.",
        "Do not put thermal receipts in paper recycling.",
        "Place them in general waste, or compost plain uncoated paper only.",
        "Choose digital receipts at the till where possible.",
      ],
      commonMistake:
        "Don't recycle thermal receipts — the BPA coating contaminates the recycled paper pulp.",
      upcycleIdea:
        "Ask for e-receipts by email or SMS and keep a photo of important paper receipts instead.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["wet wipe", "baby wipe", "cleaning wipe", "face wipe", "antibacterial wipe"],
    result: {
      itemName: "Wet wipe",
      materialsDetected: ["Polyester / polypropylene fibres", "Water", "Cleaning agents"],
      disposalCategory: "Landfill / Trash",
      confidence: 93,
      actionSteps: [
        "Never flush wipes even if the pack says 'flushable'.",
        "Bag used wipes with general waste so they do not block drains.",
        "Keep the empty pack out of recycling unless the label says it is recyclable.",
        "Switch to washable cloths for cleaning and makeup removal.",
      ],
      commonMistake:
        "Flushing wipes is the top cause of fatbergs and sewage overflows — they do not break down like toilet paper.",
      upcycleIdea:
        "Cut old cotton t-shirts into reusable cleaning cloths to replace single-use wipes.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["milk pouch", "milk sachet", "shampoo sachet", "detergent sachet", "ketchup sachet", "sauce sachet", "sachet"],
    result: {
      itemName: "Multi-layer sachet / pouch",
      materialsDetected: ["LDPE / PET laminate", "Aluminium coating", "Product residue"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Empty and rinse the sachet so it does not leak or smell.",
        "Check for a local 'flexible plastic' or sachet collection scheme.",
        "If none exists, put it in general waste — never curbside recycling.",
        "Prefer large refill packs over single-serve sachets to cut volume.",
      ],
      commonMistake:
        "Don't put sachets in plastic recycling — the bonded layers cannot be separated by normal recyclers.",
      upcycleIdea:
        "Buy a large refill and decant into small reusable bottles instead of buying single-serve sachets.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["chip bag", "crisp packet", "snack bag", "pouch", "multi-layer", "energy bar wrapper", "chocolate wrapper", "biscuit wrapper"],
    result: {
      itemName: "Multi-layer snack pouch",
      materialsDetected: ["Metallised plastic film", "Polypropylene", "Aluminium coating"],
      disposalCategory: "Landfill / Trash",
      confidence: 92,
      actionSteps: [
        "Shake out all crumbs and flatten the pouch.",
        "Check for a specialist 'flexible plastic' drop-off in your area.",
        "If none exists, place it in general waste.",
        "Never put shiny snack pouches in paper or plastic recycling.",
      ],
      commonMistake:
        "Don't trust the 'recyclable' arrow on a shiny pouch — most councils reject metallised multi-layer film.",
      upcycleIdea:
        "Choose large-format snacks or refill stores, and wash and reuse sturdy pouches for small storage.",
      co2SavedKg: 0.04,
    },
  },

  // -------------------------------------------------------------------------
  // Soft plastics and foams
  // -------------------------------------------------------------------------
  {
    keywords: ["plastic bag", "carrier bag", "cling film", "shrink wrap", "bubble wrap", "plastic film", "plastic wrap", "bread bag", "grocery bag"],
    result: {
      itemName: "Soft plastic bag / film",
      materialsDetected: ["Low-density polyethylene (LDPE)", "Ink", "Food residue"],
      disposalCategory: "Special Drop-Off",
      confidence: 84,
      actionSteps: [
        "Shake out crumbs and make sure the film is clean and dry.",
        "Collect soft plastics in one bigger bag at home.",
        "Drop them in a supermarket soft-plastic collection bin.",
        "If no drop-off exists, put them in general waste — never curbside recycling.",
      ],
      commonMistake:
        "Never put plastic bags in the recycling bin — they wrap around sorting machinery and shut entire plants down.",
      upcycleIdea:
        "Reuse clean bags as bin liners or dog-waste bags, and switch to a cloth tote for shopping.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["styrofoam", "polystyrene", "foam cup", "foam box", "packing peanuts", "thermocol", "foam packaging"],
    result: {
      itemName: "Expanded polystyrene foam",
      materialsDetected: ["EPS / Styrofoam", "Air", "Food residue"],
      disposalCategory: "Landfill / Trash",
      confidence: 89,
      actionSteps: [
        "Empty out food and liquid, then bag the foam so it does not blow away.",
        "Check for a specialist EPS drop-off — most curbside programs reject it.",
        "Break large pieces down to fit your general-waste bin.",
        "Never burn foam — it releases toxic styrene smoke.",
      ],
      commonMistake:
        "Don't put foam in recycling — it shatters into beads that contaminate the plastic and paper streams.",
      upcycleIdea:
        "Reuse clean foam blocks for drainage in plant pots or as packaging for your next parcel.",
      co2SavedKg: 0.02,
    },
  },

  // -------------------------------------------------------------------------
  // Ceramics, glassware and other non-container glass
  // -------------------------------------------------------------------------
  {
    keywords: ["ceramic", "mug", "pottery", "mirror", "window glass", "drinking glass", "pyrex", "crockery", "porcelain", "broken glass", "tumbler"],
    result: {
      itemName: "Ceramic / non-container glass",
      materialsDetected: ["Ceramic clay", "Glaze", "Silica"],
      disposalCategory: "Landfill / Trash",
      confidence: 90,
      actionSteps: [
        "Wrap broken pieces in newspaper or thick cardboard.",
        "Tape the bundle shut and label it 'sharp' if your collectors allow it.",
        "Place it in general waste, or a construction/rubble point for large amounts.",
        "Donate intact mugs and plates to charity shops instead of binning them.",
      ],
      commonMistake:
        "Don't put ceramics, mirrors or drinking glasses in glass recycling — they melt at different temperatures and ruin the batch.",
      upcycleIdea:
        "Use a chipped mug as a pen pot or plant pot; broken ceramic shards make excellent drainage crocks.",
      co2SavedKg: 0.03,
    },
  },

  // -------------------------------------------------------------------------
  // Organics
  // -------------------------------------------------------------------------
  {
    keywords: ["banana peel", "vegetable peel", "fruit peel", "food scrap", "vegetable", "fruit", "leftover", "food waste", "kitchen scrap", "bread", "rice", "curry"],
    result: {
      itemName: "Food scraps",
      materialsDetected: ["Organic matter", "Water", "Plant fibres"],
      disposalCategory: "Compost",
      confidence: 97,
      actionSteps: [
        "Separate food scraps from plastic packaging and stickers.",
        "Drain excess liquid to keep the bin light and odour-free.",
        "Add scraps to a home compost bin or municipal food-waste caddy.",
        "Balance wet greens with dry leaves or shredded cardboard.",
      ],
      commonMistake:
        "Don't compost plastic tea bags, stickers or 'compostable' PLA cups unless your facility explicitly accepts them.",
      upcycleIdea:
        "Freeze vegetable trimmings and peels to make a free, flavour-packed stock before composting what's left.",
      co2SavedKg: 0.4,
    },
  },
  {
    keywords: ["tea bag", "tea leaves", "used tea"],
    result: {
      itemName: "Used tea bag / tea leaves",
      materialsDetected: ["Tea leaves", "Paper or plastic mesh bag", "Staple / string"],
      disposalCategory: "Compost",
      confidence: 88,
      actionSteps: [
        "Check the bag: plastic mesh or 'silky' bags are not compostable.",
        "Tear open paper bags and compost the leaves; bin plastic mesh bags.",
        "Remove staples, tags and strings before composting.",
        "Add tea leaves to compost or use them as a gentle plant feed.",
      ],
      commonMistake:
        "Don't assume every tea bag is compostable — many modern mesh bags are polypropylene and never break down.",
      upcycleIdea:
        "Use cooled tea leaves as a nitrogen-rich compost additive or a light mulch around acid-loving plants.",
      co2SavedKg: 0.05,
    },
  },
  {
    keywords: ["coffee ground", "coffee pod", "used coffee"],
    result: {
      itemName: "Used coffee grounds / pod",
      materialsDetected: ["Coffee grounds", "Paper filter", "Plastic or aluminium pod"],
      disposalCategory: "Compost",
      confidence: 90,
      actionSteps: [
        "Compost loose grounds and paper filters — they are nitrogen-rich.",
        "Check whether pods are plastic or aluminium and use the maker's take-back.",
        "Never put plastic or aluminium pods in home compost.",
        "Keep grounds covered so they do not go mouldy before composting.",
      ],
      commonMistake:
        "Don't compost single-use plastic pods — only the coffee inside breaks down, leaving persistent plastic behind.",
      upcycleIdea:
        "Use cooled grounds as a compost booster or a mild natural abrasive for scrubbing pots.",
      co2SavedKg: 0.06,
    },
  },
  {
    keywords: ["egg shell", "eggshell"],
    result: {
      itemName: "Eggshells",
      materialsDetected: ["Calcium carbonate", "Membrane", "Trace protein"],
      disposalCategory: "Compost",
      confidence: 96,
      actionSteps: [
        "Crush shells so they break down faster in the compost.",
        "Add them to a home compost bin or municipal food-waste caddy.",
        "Rinse off raw egg residue if you are storing them before composting.",
        "Balance with greens; shells are a slow-release calcium source.",
      ],
      commonMistake:
        "Don't put whole shells in the bin unbroken — they take years to break down and attract pests if food clings.",
      upcycleIdea:
        "Crush and scatter shells around plants to deter slugs and add calcium to the soil.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["bone", "meat", "chicken", "fish", "dairy", "cheese", "milk"],
    result: {
      itemName: "Meat, fish, bones or dairy",
      materialsDetected: ["Protein / fat", "Bone", "Water"],
      disposalCategory: "Compost",
      confidence: 84,
      actionSteps: [
        "Check whether your council accepts meat and dairy in the food-waste bin.",
        "If home composting, avoid meat, bones and dairy — they attract pests.",
        "Wrap smelly waste tightly if it must go to general waste.",
        "Never pour fats or oils down the sink — they cause fatbergs.",
      ],
      commonMistake:
        "Don't add meat, bones or dairy to a small home compost bin — they rot slowly, smell and attract rodents.",
      upcycleIdea:
        "Make stock from bones and vegetable trimmings before composting the remains.",
      co2SavedKg: 0.5,
    },
  },
  {
    keywords: ["garden waste", "leaves", "grass clipping", "plant trimming", "flower", "hedge", "twig", "branch"],
    result: {
      itemName: "Garden / plant waste",
      materialsDetected: ["Plant fibres", "Water", "Soil"],
      disposalCategory: "Compost",
      confidence: 95,
      actionSteps: [
        "Remove plastic pots, ties and decorations from the green waste.",
        "Chop thick branches so they break down faster.",
        "Add to a green-waste bin or home compost in thin layers.",
        "Keep invasive weeds out of compost unless they are fully dried.",
      ],
      commonMistake:
        "Don't put plastic bags, pots or string in green waste — they contaminate the compost that farmers use.",
      upcycleIdea:
        "Shred prunings for mulch or build a simple leaf-mould pile for free soil conditioner.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["coconut shell", "coconut"],
    result: {
      itemName: "Coconut shell",
      materialsDetected: ["Lignin", "Cellulose", "Coir fibre"],
      disposalCategory: "Compost",
      confidence: 90,
      actionSteps: [
        "Scrape out the flesh and drink or compost it.",
        "Break or crush the shell into smaller pieces for faster composting.",
        "Add shells to a compost pile or municipal green waste.",
        "Keep the coir fibre out of plastic recycling.",
      ],
      commonMistake:
        "Don't put whole coconut shells in general waste — they take years to decompose and are easily composted instead.",
      upcycleIdea:
        "Use half shells as seedling pots, bird feeders or natural craft bowls.",
      co2SavedKg: 0.08,
    },
  },
  {
    keywords: ["cooking oil", "used oil", "frying oil", "grease", "ghee"],
    result: {
      itemName: "Used cooking oil",
      materialsDetected: ["Triglycerides", "Free fatty acids", "Water"],
      disposalCategory: "Special Drop-Off",
      confidence: 94,
      actionSteps: [
        "Let the oil cool completely before handling it.",
        "Pour it into a sealed container — never down the sink or drain.",
        "Take it to a used-oil collection point or a biodiesel recycler.",
        "Small amounts can be absorbed in newspaper and binned, never poured.",
      ],
      commonMistake:
        "Never pour oil down the drain — it solidifies, blocks pipes and causes fatbergs and sewer overflows.",
      upcycleIdea:
        "Filter and reuse frying oil once or twice, then donate it to a biodiesel or soap-making scheme.",
      co2SavedKg: 0.4,
    },
  },
  {
    keywords: ["pet waste", "dog poop", "cat litter", "animal waste"],
    result: {
      itemName: "Pet waste / litter",
      materialsDetected: ["Organic matter", "Pathogens", "Clay / silica litter"],
      disposalCategory: "Landfill / Trash",
      confidence: 92,
      actionSteps: [
        "Bag pet waste and used litter securely before binning.",
        "Never put pet waste in a home compost or green-waste bin.",
        "Do not flush litter or waste down the toilet.",
        "Use a dedicated pet-waste bin or general waste bin.",
      ],
      commonMistake:
        "Don't compost pet waste — it carries pathogens that can spread to food crops and waterways.",
      upcycleIdea:
        "Use biodegradable pickup bags and scoop litter daily to reduce odour and waste volume.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["cigarette", "cigarette butt", "cigar", "tobacco"],
    result: {
      itemName: "Cigarette butt",
      materialsDetected: ["Cellulose acetate filter", "Paper", "Tobacco residue", "Ash"],
      disposalCategory: "Landfill / Trash",
      confidence: 95,
      actionSteps: [
        "Make sure the butt is fully out and cold before binning it.",
        "Never flick butts onto the street or into drains — they reach waterways.",
        "Put it in a general-waste bin or a pocket ashtray.",
        "Do not put cigarette waste in recycling or compost.",
      ],
      commonMistake:
        "Cigarette filters are plastic, not paper — they persist for years and leach nicotine into water.",
      upcycleIdea:
        "Carry a pocket ashtray and consider a quit programme to cut both litter and health costs.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["chewing gum", "gum"],
    result: {
      itemName: "Chewing gum",
      materialsDetected: ["Synthetic gum base", "Sweeteners", "Flavourings"],
      disposalCategory: "Landfill / Trash",
      confidence: 94,
      actionSteps: [
        "Wrap the gum in a tissue or paper before binning it.",
        "Never spit gum on the street, pavement or into drains.",
        "Put the wrapped gum in a general-waste bin.",
        "Choose sugar-free gum in plastic-free packaging where possible.",
      ],
      commonMistake:
        "Don't spit gum on the ground — it is a synthetic plastic that sticks to shoes, wildlife and drains for years.",
      upcycleIdea:
        "Keep a small tin for spent gum until you reach a bin, and prefer plastic-free gum brands.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["ash", "charcoal", "coal", "fireplace", "barbecue"],
    result: {
      itemName: "Cooled ash / charcoal",
      materialsDetected: ["Carbon", "Minerals", "Trace heavy metals (treated wood)"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Make sure the ash is completely cold — wait at least 48 hours.",
        "Bag it securely so it does not blow around.",
        "Small amounts of plain wood ash can go in compost; treated or charcoal ash should be binned.",
        "Never put hot ash in any bin — it can start a fire.",
      ],
      commonMistake:
        "Don't bin hot ash or pour it into a plastic bin — residual heat melts bins and starts fires.",
      upcycleIdea:
        "Use a little plain wood ash as a garden soil amendment if your soil is acidic.",
      co2SavedKg: 0.01,
    },
  },

  // -------------------------------------------------------------------------
  // Sanitary, personal care and sharps
  // -------------------------------------------------------------------------
  {
    keywords: ["sanitary pad", "sanitary napkin", "tampon", "menstrual", "panty liner"],
    result: {
      itemName: "Sanitary pad / tampon",
      materialsDetected: ["Cotton / SAP gel", "Plastic backing", "Adhesive"],
      disposalCategory: "Landfill / Trash",
      confidence: 97,
      actionSteps: [
        "Wrap the used item in its wrapper, paper or a bag.",
        "Place it in general waste — never flush pads or tampons.",
        "Do not put them in recycling or compost bins.",
        "Keep a small lidded bin in the bathroom for discreet disposal.",
      ],
      commonMistake:
        "Flushing pads and tampons blocks toilets and sewers — they do not break down like toilet paper.",
      upcycleIdea:
        "Consider a menstrual cup or reusable pads to cut thousands of disposables over their lifetime.",
      co2SavedKg: 0.04,
    },
  },
  {
    keywords: ["diaper", "nappy", "pull-up", "baby wipe"],
    result: {
      itemName: "Disposable diaper / nappy",
      materialsDetected: ["SAP gel", "Plastic film", "Fluff pulp", "Faeces"],
      disposalCategory: "Landfill / Trash",
      confidence: 97,
      actionSteps: [
        "Empty solids into the toilet where possible, then wrap the diaper.",
        "Bag it tightly and place it in general waste.",
        "Never put diapers in recycling or compost bins.",
        "Use a lidded nappy bin to control odour and pests.",
      ],
      commonMistake:
        "Don't flush diapers or wipes — they cause the worst sewer blockages and are not designed to break down.",
      upcycleIdea:
        "Use reusable cloth nappies for part of the day to cut disposable-nappy volume dramatically.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["face mask", "surgical mask", "n95", "glove", "latex glove", "nitrile glove", "ppe"],
    result: {
      itemName: "Mask / disposable gloves",
      materialsDetected: ["Polypropylene", "Elastic", "Nitrile / latex"],
      disposalCategory: "Landfill / Trash",
      confidence: 95,
      actionSteps: [
        "Remove masks and gloves by the straps without touching the outer surface.",
        "Bag them and place in general waste — never recycling.",
        "Do not drop them on the street or in open drains.",
        "Wash your hands after handling used PPE.",
      ],
      commonMistake:
        "Don't put masks or gloves in recycling — they tangle sorting equipment and are a biohazard risk.",
      upcycleIdea:
        "Choose reusable cloth masks for everyday use and reserve disposable PPE for clinical settings.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["cotton bud", "ear swab", "q-tip", "cotton swab"],
    result: {
      itemName: "Cotton bud / ear swab",
      materialsDetected: ["Plastic stick", "Cotton tips", "Body wax"],
      disposalCategory: "Landfill / Trash",
      confidence: 94,
      actionSteps: [
        "Never flush cotton buds — they pass through filters into rivers and oceans.",
        "Bag used buds and place them in general waste.",
        "Choose paper-stem buds if you must use them.",
        "Do not use buds inside the ear canal — it is unsafe.",
      ],
      commonMistake:
        "Flushing cotton buds is a major source of beach litter and sewer blockages — always bin them.",
      upcycleIdea:
        "Switch to a reusable ear-cleaning tool or a washable cloth for makeup touch-ups.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["razor", "blade", "shaving razor", "razor blade", "sharps"],
    result: {
      itemName: "Razor / blade (sharp)",
      materialsDetected: ["Steel blade", "Plastic handle", "Lubricating strip"],
      disposalCategory: "Landfill / Trash",
      confidence: 90,
      actionSteps: [
        "Wrap the blade in thick paper or cardboard and tape it shut.",
        "Label the bundle 'sharp' if your collector allows marked waste.",
        "Place it in general waste — never loose in a recycling bag.",
        "Collect used blades in a rigid tin for safer disposal.",
      ],
      commonMistake:
        "Don't drop loose blades or razors in the bin — they injure waste workers and puncture collection bags.",
      upcycleIdea:
        "Use a safety razor with replaceable blades to cut disposable-razor plastic waste sharply.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["pen", "marker", "highlighter", "ballpoint", "felt tip"],
    result: {
      itemName: "Pen / marker",
      materialsDetected: ["Polystyrene / PP body", "Ink", "Metal tip", "Cap"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Check for a stationery or pen take-back scheme at schools or offices.",
        "If none exists, place the pen in general waste.",
        "Do not put pens in paper or plastic recycling.",
        "Remove and recycle metal parts where a scheme accepts them.",
      ],
      commonMistake:
        "Don't put pens in plastic recycling — mixed plastics, ink and metal make them hard to reprocess.",
      upcycleIdea:
        "Use refillable pens and replace ink refills instead of buying new pens.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["toothbrush", "toothpaste tube", "dental floss", "mouthwash"],
    result: {
      itemName: "Dental care item",
      materialsDetected: ["Mixed plastic", "Nylon bristles", "Aluminium / plastic tube"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Let the toothpaste tube empty fully before binning it.",
        "Check for a oral-care take-back scheme — some brands recycle brushes and tubes.",
        "Otherwise place the item in general waste.",
        "Never put toothpaste tubes in plastic recycling.",
      ],
      commonMistake:
        "Don't put toothpaste tubes in plastic recycling — they are multi-layer with a plastic or aluminium barrier.",
      upcycleIdea:
        "Switch to a bamboo toothbrush and toothpaste tablets to cut plastic dental waste.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["cosmetic", "makeup", "lipstick", "mascara", "foundation", "compact powder", "eyeliner"],
    result: {
      itemName: "Cosmetic / makeup packaging",
      materialsDetected: ["Mixed plastic", "Metal mirror", "Residual product", "Cardboard"],
      disposalCategory: "Landfill / Trash",
      confidence: 85,
      actionSteps: [
        "Scrape out leftover product and wipe the container clean.",
        "Check for a beauty take-back scheme for empties.",
        "Separate cardboard outer boxes for paper recycling.",
        "If no scheme exists, place the mixed packaging in general waste.",
      ],
      commonMistake:
        "Don't put makeup packaging in plastic recycling — mirrors, pumps and mixed materials contaminate the stream.",
      upcycleIdea:
        "Clean and reuse sturdy compacts or jars for travel storage, and choose refillable palettes.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["phone case", "mobile cover", "silicone case", "back cover"],
    result: {
      itemName: "Phone case / cover",
      materialsDetected: ["TPU / silicone", "Polycarbonate", "Magnets (some)"],
      disposalCategory: "Landfill / Trash",
      confidence: 86,
      actionSteps: [
        "Wipe off dirt and check for a phone-case take-back scheme.",
        "Remove any magnets, metal plates or card holders first.",
        "If no scheme exists, place it in general waste.",
        "Do not put silicone or TPU cases in curbside plastic recycling.",
      ],
      commonMistake:
        "Don't bin a case that still fits a family member's phone — passing it on avoids new plastic entirely.",
      upcycleIdea:
        "Keep the previous case as a spare or donate it to a refurbisher instead of buying a new one.",
      co2SavedKg: 0.05,
    },
  },

  // -------------------------------------------------------------------------
  // Textiles, footwear and bulky goods
  // -------------------------------------------------------------------------
  {
    keywords: ["clothes", "clothing", "shirt", "t-shirt", "trouser", "jeans", "jacket", "sweater", "textile", "fabric", "dress", "saree", "kurta"],
    result: {
      itemName: "Worn clothing / textile",
      materialsDetected: ["Cotton / synthetic fibres", "Dyes", "Plastic buttons", "Rubber sole"],
      disposalCategory: "Special Drop-Off",
      confidence: 91,
      actionSteps: [
        "Make sure items are clean and dry — wet textiles grow mould in collection bins.",
        "Bag wearable items separately from stained rags.",
        "Drop them at a charity shop, textile bank or clothing drive.",
        "Sell or swap branded pieces online before donating.",
      ],
      commonMistake:
        "Don't put textiles in curbside recycling — they tangle sorting equipment and are not part of that stream.",
      upcycleIdea:
        "Turn worn cotton into cleaning rags or a quilt, and repair a missing button before giving up on a garment.",
      co2SavedKg: 2.1,
    },
  },
  {
    keywords: ["shoe", "sneaker", "sandal", "slipper", "boot", "footwear", "chappal"],
    result: {
      itemName: "Worn footwear",
      materialsDetected: ["Leather / synthetic upper", "Rubber sole", "Foam", "Adhesive"],
      disposalCategory: "Special Drop-Off",
      confidence: 90,
      actionSteps: [
        "Brush off dirt and check whether the pair can be repaired or resoled.",
        "Keep pairs together and bag them for a shoe bank or charity.",
        "Donate wearable shoes; send badly worn pairs to a footwear recycler.",
        "Do not put shoes in curbside recycling.",
      ],
      commonMistake:
        "Don't bin repairable shoes — a simple resole or clean often gives them years more use.",
      upcycleIdea:
        "Use worn-out shoes as planters or donate them to a recycler that turns soles into playground surfacing.",
      co2SavedKg: 1.5,
    },
  },
  {
    keywords: ["furniture", "sofa", "couch", "chair", "table", "desk", "wardrobe", "cupboard", "bed frame", "shelf"],
    result: {
      itemName: "Furniture / bulky household item",
      materialsDetected: ["Wood / MDF", "Metal fixings", "Foam", "Fabric"],
      disposalCategory: "Special Drop-Off",
      confidence: 88,
      actionSteps: [
        "Check whether it can be repaired, reupholstered or donated first.",
        "Book a bulky-waste pickup or take it to a household waste centre.",
        "Remove glass, mirrors and loose cushions before transport.",
        "Never dump furniture on the street or in a park.",
      ],
      commonMistake:
        "Don't leave furniture on the pavement — it is fly-tipping, blocks access and gets spoiled by rain.",
      upcycleIdea:
        "Repaint or reupholster a sturdy piece, or donate it to a community reuse project.",
      co2SavedKg: 15,
    },
  },
  {
    keywords: ["mattress", "bed", "pillow", "duvet", "quilt", "blanket"],
    result: {
      itemName: "Mattress / bedding",
      materialsDetected: ["Foam / springs", "Fabric", "Polyester filling"],
      disposalCategory: "Special Drop-Off",
      confidence: 87,
      actionSteps: [
        "Check for a mattress or bedding take-back scheme or charity.",
        "Book a bulky-waste collection if you cannot transport it.",
        "Keep it dry and bagged until collection to prevent mould.",
        "Never dump bedding or mattresses on the street.",
      ],
      commonMistake:
        "Don't put mattresses in a skip without checking — many contain recyclable springs and foam that need separation.",
      upcycleIdea:
        "Donate clean bedding to animal shelters, and use old pillows as garden kneelers.",
      co2SavedKg: 8,
    },
  },
  {
    keywords: ["carpet", "rug", "curtain", "blind", "upholstery"],
    result: {
      itemName: "Carpet / curtain / upholstery",
      materialsDetected: ["Synthetic or wool fibres", "Latex backing", "Metal hooks"],
      disposalCategory: "Special Drop-Off",
      confidence: 85,
      actionSteps: [
        "Roll carpets tightly and tie them for transport.",
        "Remove metal hooks, rings and rods before disposal.",
        "Check for a textile or carpet recycler or a bulky-waste pickup.",
        "Donate clean curtains and rugs if they are still usable.",
      ],
      commonMistake:
        "Don't put carpets or curtains in curbside recycling — long fibres wrap around sorting machinery.",
      upcycleIdea:
        "Cut worn textiles into garage rags, pet bedding or a draft excluder.",
      co2SavedKg: 3,
    },
  },
  {
    keywords: ["umbrella", "parasol"],
    result: {
      itemName: "Broken umbrella",
      materialsDetected: ["Metal ribs", "Polyester canopy", "Plastic handle"],
      disposalCategory: "Special Drop-Off",
      confidence: 82,
      actionSteps: [
        "Check whether a local repair shop can replace a rib or the canopy.",
        "If beyond repair, separate the metal frame for scrap where accepted.",
        "Bag the fabric with general waste.",
        "Never leave broken umbrellas on the street or in drains.",
      ],
      commonMistake:
        "Don't bin a whole umbrella as one lump — the metal frame is recyclable and the fabric is not.",
      upcycleIdea:
        "Repurpose the waterproof canopy into a tote bag or garden cover, and keep the handle for a walking stick.",
      co2SavedKg: 0.5,
    },
  },
  {
    keywords: ["helmet", "hard hat", "bike helmet"],
    result: {
      itemName: "Damaged helmet",
      materialsDetected: ["EPS foam", "Polycarbonate shell", "Nylon straps"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Retire any helmet that has taken an impact — the foam may be cracked.",
        "Cut the straps so it cannot be reused unsafely.",
        "Check for a helmet take-back scheme; otherwise bin it.",
        "Keep the shell out of plastic recycling.",
      ],
      commonMistake:
        "Don't reuse or donate a crash-damaged helmet — hidden foam damage means it will not protect the next wearer.",
      upcycleIdea:
        "Use retired helmets as planters or birdhouses after removing the straps.",
      co2SavedKg: 0.6,
    },
  },
  {
    keywords: ["toy", "doll", "lego", "puzzle", "board game", "stuffed animal", "teddy"],
    result: {
      itemName: "Toy / game",
      materialsDetected: ["Mixed plastic", "Fabric filling", "Batteries (some)", "Cardboard"],
      disposalCategory: "Special Drop-Off",
      confidence: 84,
      actionSteps: [
        "Remove and tape any batteries before disposing of the toy.",
        "Clean washable soft toys and donate usable items.",
        "Check for a toy library or school donation scheme.",
        "If broken, put mixed-material toys in general waste — not recycling.",
      ],
      commonMistake:
        "Don't bin working toys or games — donation keeps them in use and out of landfill.",
      upcycleIdea:
        "Set up a toy swap with neighbours or donate to a children's charity.",
      co2SavedKg: 1,
    },
  },
  {
    keywords: ["wood", "timber", "plank", "pallet", "log", "tree branch"],
    result: {
      itemName: "Wood / timber offcut",
      materialsDetected: ["Wood", "Nails / screws", "Paint or varnish (some)"],
      disposalCategory: "Special Drop-Off",
      confidence: 82,
      actionSteps: [
        "Remove nails, screws and metal fixings before disposal.",
        "Keep treated or painted wood separate from untreated timber.",
        "Take untreated wood to a green-waste or timber recycler.",
        "Never burn painted or treated wood — it releases toxic fumes.",
      ],
      commonMistake:
        "Don't burn painted, varnished or treated wood in a home fire or garden — the smoke is toxic.",
      upcycleIdea:
        "Use clean offcuts for small repairs, garden borders or a DIY compost bin.",
      co2SavedKg: 1.2,
    },
  },

  // -------------------------------------------------------------------------
  // Mixed / scrap
  // -------------------------------------------------------------------------
  {
    keywords: ["metal scrap", "scrap metal", "iron", "steel", "copper wire", "brass", "nut", "bolt", "hardware"],
    result: {
      itemName: "Metal scrap",
      materialsDetected: ["Iron / steel / copper", "Rust", "Paint / coating"],
      disposalCategory: "Recycle",
      confidence: 84,
      actionSteps: [
        "Sort ferrous and non-ferrous metals where your centre asks for it.",
        "Remove plastic, wood and rubber attachments.",
        "Take large scrap to a metal recycler or scrap dealer.",
        "Handle sharp edges with gloves and keep small parts contained.",
      ],
      commonMistake:
        "Don't put mixed metal-and-plastic items in curbside recycling — separate the metal first.",
      upcycleIdea:
        "Save small metal offcuts for repairs or a community maker space before scrapping them.",
      co2SavedKg: 0.8,
    },
  },
];

/** Deterministic keyword engine — no API key, no network, no randomness. */
export function fallbackAnalyze(description: string): WasteAnalysisResult {
  const text = description.toLowerCase();
  if (!text) return GENERIC_RESULT;

  for (const rule of FALLBACK_RULES) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return {
        ...rule.result,
        materialsDetected: [...rule.result.materialsDetected],
        actionSteps: [...rule.result.actionSteps],
      };
    }
  }

  return {
    ...GENERIC_RESULT,
    itemName: `Unrecognised item: ${description.slice(0, 40)}`,
  };
}


/** A ready-to-show offline outcome, used when the live engine cannot load. */
export function fallbackOutcome(description: string): AnalysisOutcome {
  return {
    result: fallbackAnalyze(description),
    source: "fallback",
    notice:
      "Offline demo mode — live Gemini needs an internet connection. Open the installed app for live AI.",
  };
}
```

## src/data/binGuide.ts

**Role:** Static content for the bin guide.  
**Size:** 130 lines

```ts
import type { DisposalCategory } from "../types/waste";

export interface BinGuideEntry {
  category: DisposalCategory;
  /** Plain-language name of the bin or drop-off point. */
  route: string;
  /** One-line rule people can remember. */
  rule: string;
  /** Typical items that belong here. */
  goesIn: string[];
  /** Things that must never go here. */
  keepOut: string[];
  /** Why the rule matters, in one sentence. */
  whyItMatters: string;
}

/**
 * Human-friendly reference data for the five disposal routes.
 * Kept separate from Gemini so the guide always works offline.
 */
export const BIN_GUIDE: BinGuideEntry[] = [
  {
    category: "Recycle",
    route: "Blue recycling bin",
    rule: "Clean, dry, loose — no bags.",
    goesIn: [
      "PET and HDPE bottles, rigid tubs and trays",
      "Drink cans, food tins and balled-up foil",
      "Newspaper, office paper, books and flattened cardboard",
      "Glass bottles and jars (check local rules)",
      "Clean cartons only where your council accepts them",
    ],
    keepOut: [
      "Greasy food residue or half-full containers",
      "Plastic bags, cling film, sachets and soft wrappers",
      "Wet, food-stained or thermal receipt paper",
      "Ceramics, mirrors, drinking glasses and Pyrex",
      "Batteries, electronics and any hazardous item",
    ],
    whyItMatters:
      "One dirty or bagged item can contaminate a whole truckload and send good recycling to landfill.",
  },
  {
    category: "Compost",
    route: "Green bin or home compost",
    rule: "Food and garden scraps only.",
    goesIn: [
      "Fruit and vegetable scraps, peels and cores",
      "Coffee grounds, loose tea leaves and eggshells",
      "Garden clippings, leaves, flowers and coconut shells",
      "Plain paper tea bags, napkins and greasy pizza-box base",
      "Meat, fish and dairy only if your council accepts them",
    ],
    keepOut: [
      "Plastic or 'silky' mesh tea bags, stickers and rubber bands",
      "Plastic bags, sachets and any packaging",
      "Pet waste and cat litter",
      "Batteries, glass, metal or chemicals",
    ],
    whyItMatters:
      "Composting keeps food out of landfill, where it would release methane — a potent greenhouse gas.",
  },
  {
    category: "Landfill / Trash",
    route: "General waste bin",
    rule: "Only what cannot be recycled or composted.",
    goesIn: [
      "Poly-lined coffee cups, sachets and drink pouches",
      "Chip bags, crisp packets and metallised wrappers",
      "Broken ceramics, mirrors, Pyrex and drinking glasses",
      "Used foam, sponges, nappies and sanitary waste",
      "Used masks, gloves, wipes, cotton buds and razors (wrapped)",
      "Pens, dental items, cosmetics and mixed-material toys",
    ],
    keepOut: [
      "Batteries, bulbs or electronics",
      "Aerosols, paints, medicines or chemicals",
      "Anything that still works or could be donated",
    ],
    whyItMatters:
      "This is the last resort. Bag messy waste so it does not leak, but never hide hazardous items in it.",
  },
  {
    category: "E-Waste / Hazardous",
    route: "E-waste drop-off or retailer take-back",
    rule: "Never put electronics or batteries in any bin.",
    goesIn: [
      "Chargers, cables and power adapters",
      "Batteries, power banks and vapes",
      "Light bulbs, tube lights and LED strips",
      "Phones, tablets, laptops, printers and circuit boards",
      "Headphones, keyboards, remotes and small appliances",
      "Paints, solvents, pesticides, mercury devices and nail polish",
    ],
    keepOut: [
      "Swollen or leaking batteries (isolate and report them)",
      "Items with exposed wiring or damaged casings",
      "Mixed e-waste thrown loose in general waste",
      "Chemicals poured down drains or mixed together",
    ],
    whyItMatters:
      "Lithium batteries can spark fires in garbage trucks and sorting plants — and e-waste holds valuable metals.",
  },
  {
    category: "Special Drop-Off",
    route: "Household waste centre, pharmacy or charity",
    rule: "Book it or drop it off — do not bin it.",
    goesIn: [
      "Aerosols and pressurised cans",
      "Paints, solvents, pesticides and used cooking oil",
      "Unused medicines and sharps (pharmacy or clinical service)",
      "Textiles, shoes and reusable furniture",
      "Mattresses, carpets, bulky goods and soft plastics",
      "Multi-layer cartons and printer cartridges (take-back schemes)",
    ],
    keepOut: [
      "Mixed chemicals or unlabelled containers",
      "Pressurised cans near heat or flames",
      "Wet textiles or items that can still be repaired or donated",
      "Anything you are unsure about — ask first",
    ],
    whyItMatters:
      "Special items need trained handling. Puncturing or burning them can seriously harm people and the environment.",
  },
];

export function getBinGuideEntry(category: DisposalCategory): BinGuideEntry {
  return BIN_GUIDE.find((entry) => entry.category === category) ?? BIN_GUIDE[2];
}
```

## src/data/samplePresets.ts

**Role:** One-click demo presets and their hand-written results.  
**Size:** 220 lines

```ts
import type { SamplePreset } from "../types/waste";

/**
 * 1-click demo presets. Thumbnails are inline SVG data-URLs, so the entire
 * demo (images included) works with no network connection and no uploads.
 */
const svg = (markup: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;

const pizzaThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="pbox" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e7b558"/><stop offset="1" stop-color="#c98b2e"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#pbg)"/>
  <circle cx="332" cy="50" r="82" fill="#f59e0b" opacity="0.10"/>
  <g transform="translate(58 62)">
    <path d="M14 30 L150 8 L288 34 L276 152 L150 176 L22 150 Z" fill="#a16207" opacity="0.35"/>
    <path d="M10 24 L150 2 L284 28 L272 146 L150 170 L18 144 Z" fill="url(#pbox)"/>
    <path d="M10 24 L150 2 L150 170 L18 144 Z" fill="#f3c96b"/>
    <ellipse cx="120" cy="92" rx="30" ry="18" fill="#a16207" opacity="0.45"/>
    <ellipse cx="205" cy="118" rx="22" ry="13" fill="#a16207" opacity="0.35"/>
    <ellipse cx="185" cy="62" rx="16" ry="9" fill="#a16207" opacity="0.3"/>
    <path d="M118 96 L206 70 L244 118 L166 148 Z" fill="#f97316"/>
    <path d="M118 96 L206 70 L244 118 L166 148 Z" fill="#fbbf24" opacity="0.45"/>
    <circle cx="168" cy="102" r="8" fill="#b91c1c"/>
    <circle cx="196" cy="118" r="7" fill="#b91c1c"/>
    <circle cx="186" cy="92" r="6" fill="#b91c1c"/>
  </g>
</svg>`);

const cupThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="cup" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e2e8f0"/><stop offset="0.55" stop-color="#f8fafc"/><stop offset="1" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="sleeve" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#92400e"/><stop offset="0.5" stop-color="#b45309"/><stop offset="1" stop-color="#78350f"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#cbg)"/>
  <circle cx="86" cy="60" r="80" fill="#38bdf8" opacity="0.08"/>
  <g stroke="#94a3b8" stroke-width="4" stroke-linecap="round" opacity="0.45" fill="none">
    <path d="M178 46 q10 -12 0 -24"/>
    <path d="M200 42 q10 -12 0 -24"/>
    <path d="M222 46 q10 -12 0 -24"/>
  </g>
  <path d="M150 92 L250 92 L236 228 Q235 240 223 240 L177 240 Q165 240 164 228 Z" fill="url(#cup)"/>
  <path d="M158 128 L242 128 L236 186 L164 186 Z" fill="url(#sleeve)"/>
  <path d="M161 145 L239 145 M163 163 L237 163" stroke="#fbbf24" stroke-width="3" opacity="0.35"/>
  <rect x="136" y="74" width="128" height="24" rx="11" fill="#334155"/>
  <rect x="136" y="74" width="128" height="9" rx="4.5" fill="#475569"/>
  <path d="M164 210 L236 210" stroke="#94a3b8" stroke-width="3" opacity="0.25"/>
</svg>`);

const chargerThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="ebg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#111827"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#ebg)"/>
  <circle cx="318" cy="212" r="86" fill="#f59e0b" opacity="0.09"/>
  <path d="M112 62 C 60 120, 210 130, 168 196 C 150 226, 210 224, 246 210"
        fill="none" stroke="#1e293b" stroke-width="22" stroke-linecap="round"/>
  <path d="M112 62 C 60 120, 210 130, 168 196 C 150 226, 210 224, 246 210"
        fill="none" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
  <path d="M112 62 C 60 120, 210 130, 168 196 C 150 226, 210 224, 246 210"
        fill="none" stroke="#64748b" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 14"/>
  <rect x="96" y="40" width="44" height="34" rx="8" fill="#94a3b8" transform="rotate(-12 118 57)"/>
  <rect x="108" y="30" width="20" height="12" rx="4" fill="#cbd5e1" transform="rotate(-12 118 36)"/>
  <g transform="rotate(16 250 214)">
    <rect x="240" y="196" width="34" height="34" rx="7" fill="#334155"/>
    <path d="M246 200 L256 200 M246 206 L262 206" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="252" cy="220" r="3" fill="#fbbf24"/>
  </g>
  <g transform="translate(272 60)">
    <circle cx="26" cy="26" r="26" fill="#f59e0b" opacity="0.16"/>
    <path d="M30 8 L14 32 L27 32 L22 48 L42 24 L29 24 Z" fill="#fbbf24"/>
  </g>
</svg>`);

const aerosolThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="abg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="can" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#94a3b8"/><stop offset="0.45" stop-color="#f1f5f9"/><stop offset="1" stop-color="#64748b"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#abg)"/>
  <circle cx="310" cy="60" r="76" fill="#f59e0b" opacity="0.10"/>
  <ellipse cx="200" cy="240" rx="64" ry="10" fill="#000000" opacity="0.35"/>
  <rect x="164" y="66" width="72" height="26" rx="8" fill="#334155"/>
  <rect x="176" y="58" width="48" height="12" rx="5" fill="#64748b"/>
  <path d="M158 96 L242 96 L246 226 Q246 236 236 236 L164 236 Q154 236 154 226 Z" fill="url(#can)"/>
  <rect x="158" y="126" width="84" height="74" fill="#0f766e"/>
  <path d="M182 148 L210 148 L196 166 L208 166 L180 188 L190 168 L178 168 Z" fill="#fbbf24"/>
  <g fill="#e2e8f0" opacity="0.8">
    <circle cx="258" cy="86" r="3"/><circle cx="272" cy="74" r="2.5"/><circle cx="285" cy="88" r="2"/>
    <circle cx="266" cy="98" r="2"/><circle cx="292" cy="72" r="2.5"/>
  </g>
  <path d="M154 108 L246 108" stroke="#94a3b8" stroke-width="2" opacity="0.4"/>
</svg>`);

export const samplePresets: SamplePreset[] = [
  {
    id: "greasy-pizza-box",
    label: "Greasy pizza box",
    tagline: "Compost vs recycle",
    prompt:
      "A takeaway pizza box: cardboard soaked with grease and cheese on the bottom, with a clean dry lid.",
    thumbnail: pizzaThumb,
    fallback: {
      itemName: "Greasy pizza box",
      materialsDetected: ["Cardboard", "Food grease", "Cheese residue"],
      disposalCategory: "Compost",
      confidence: 96,
      actionSteps: [
        "Tear off the clean, dry lid and recycle that cardboard with paper.",
        "Compost the greasy bottom half, or bag it for landfill if your city has no food-waste collection.",
        "Remove plastic windows, stickers and leftover crusts before sorting.",
        "Flatten the clean piece so it takes up less space in the blue bin.",
      ],
      commonMistake:
        "Never put a whole greasy box in recycling — oil contaminates the paper pulp and can ruin an entire batch.",
      upcycleIdea:
        "Shred dry cardboard into compost 'browns', or layer it under mulch as a weed-blocking sheet in the garden.",
      co2SavedKg: 0.35,
    },
  },
  {
    id: "coffee-cup",
    label: "Coffee cup",
    tagline: "Poly-lined paper",
    prompt:
      "A used disposable takeaway coffee cup with a plastic lid, a kraft cardboard sleeve and leftover coffee inside.",
    thumbnail: cupThumb,
    fallback: {
      itemName: "Disposable coffee cup (poly-lined)",
      materialsDetected: ["Paperboard", "Polyethylene lining", "Plastic lid (PP #5)", "Kraft sleeve"],
      disposalCategory: "Landfill / Trash",
      confidence: 97,
      actionSteps: [
        "Pour out leftover liquid and let the cup dry.",
        "Snap off the lid and recycle it only if your council accepts PP #5 plastics.",
        "Tear off the cardboard sleeve and recycle it with paper.",
        "Put the cup itself in general waste — the fused plastic lining can't be separated at a paper mill.",
      ],
      commonMistake:
        "Don't 'wish-cycle' the cup into paper recycling; the plastic lining makes it non-recyclable in most systems.",
      upcycleIdea:
        "Keep a reusable cup clipped to your bag. Stuck with a disposable one? Poke drainage holes and use it as a seedling starter.",
      co2SavedKg: 0.08,
    },
  },
  {
    id: "phone-charger",
    label: "Phone charger",
    tagline: "Frayed e-waste",
    prompt:
      "A broken phone charging cable: frayed insulation near the connector, exposed copper wires, still attached to a wall adapter.",
    thumbnail: chargerThumb,
    fallback: {
      itemName: "Broken phone charger cable",
      materialsDetected: ["Copper wiring", "PVC insulation", "Aluminium shielding", "Plastic connectors"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 98,
      actionSteps: [
        "Stop using it if the insulation is cracked — exposed copper can short or spark.",
        "Coil it loosely and tape the ends so the wire can't poke through a bag.",
        "Drop it at an e-waste bin, household hazardous waste site or retailer take-back counter.",
        "Never cut the cable open to salvage copper yourself.",
      ],
      commonMistake:
        "Don't put cables in the blue bin — thin wires wrap around sorting machinery and can shut a recycling plant down.",
      upcycleIdea:
        "Buy one braided long-life cable instead of three cheap ones, and donate working spares to a repair café or school.",
      co2SavedKg: 1.4,
    },
  },
  {
    id: "aerosol-can",
    label: "Aerosol can",
    tagline: "Pressurised special",
    prompt:
      "An empty aerosol deodorant can with its plastic cap, still containing a little propellant and pressure.",
    thumbnail: aerosolThumb,
    fallback: {
      itemName: "Empty aerosol deodorant can",
      materialsDetected: ["Aluminium/steel can", "Residual propellant", "Plastic cap & nozzle"],
      disposalCategory: "Special Drop-Off",
      confidence: 92,
      actionSteps: [
        "Make sure the can is completely empty — spray until only air comes out.",
        "Remove the plastic cap and nozzle and place them in general waste.",
        "Take the empty metal can to a household hazardous waste site or a store that accepts aerosols.",
        "If your council explicitly lists empty aerosols in curbside recycling, follow their guide.",
      ],
      commonMistake:
        "Never puncture, crush or burn an aerosol can — residual propellant can explode, even when it feels empty.",
      upcycleIdea:
        "Switch to a refillable stick or roll-on to cut propellant use, and reuse the plastic cap as a tiny paint or glue dish.",
      co2SavedKg: 0.2,
    },
  },
];
```

---

# 4. Types + utilities

## src/types/waste.ts

**Role:** Waste categories, result and analysis types.  
**Size:** 76 lines

```ts
/**
 * Shared types for EcoLens AI.
 *
 * The disposal category union is the single source of truth used by the UI,
 * the Gemini response schema and the offline fallback analyzer.
 */

export type DisposalCategory =
  | "Recycle"
  | "Compost"
  | "Landfill / Trash"
  | "E-Waste / Hazardous"
  | "Special Drop-Off";

export const DISPOSAL_CATEGORIES: DisposalCategory[] = [
  "Recycle",
  "Compost",
  "Landfill / Trash",
  "E-Waste / Hazardous",
  "Special Drop-Off",
];

/** Exact shape of every successful analysis, from Gemini or the fallback engine. */
export interface WasteAnalysisResult {
  itemName: string;
  materialsDetected: string[];
  disposalCategory: DisposalCategory;
  /** 0 - 100 */
  confidence: number;
  actionSteps: string[];
  commonMistake: string;
  upcycleIdea: string;
  co2SavedKg: number;
}

export type AnalysisSource = "gemini" | "fallback";

export interface AnalysisOutcome {
  result: WasteAnalysisResult;
  source: AnalysisSource;
  /** Non-blocking banner text, e.g. when fallback mode kicks in. */
  notice: string | null;
}

export type ScanMode = "image" | "text" | "sample";

export interface ScanHistoryItem {
  id: string;
  createdAt: number;
  mode: ScanMode;
  source: AnalysisSource;
  /** Small compressed preview (or preset SVG) kept in localStorage. */
  thumbnail: string | null;
  result: WasteAnalysisResult;
}

export interface SamplePreset {
  id: string;
  /** Short chip label. */
  label: string;
  /** One-line hint shown next to the label. */
  tagline: string;
  /** Prompt sent to Gemini in live mode. */
  prompt: string;
  /** Inline SVG data-URL thumbnail so presets work fully offline. */
  thumbnail: string;
  /** Deterministic result used when no API key is configured. */
  fallback: WasteAnalysisResult;
}

export interface ScanImagePayload {
  mimeType: string;
  /** Raw base64 (no `data:` prefix). */
  base64: string;
}
```

## src/types/auth.ts

**Role:** User profile type.  
**Size:** 7 lines

```ts
/** Locally stored demo session. No password or credential is ever persisted. */
export interface UserProfile {
  name: string;
  email: string;
  joinedAt: number;
}
```

## src/utils/geminiKey.ts

**Role:** Runtime key storage (localStorage) with build-time fallback.  
**Size:** 93 lines

```ts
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
```

## src/utils/imageHelper.ts

**Role:** Validates and resizes photos to 1024px JPEG before upload.  
**Size:** 125 lines

```ts
/**
 * Image helpers.
 *
 * Phone cameras produce 4–12 MB JPEGs. Sending those to Gemini is slow and
 * can blow past request limits, so every upload is decoded, downscaled to a
 * max edge of 1024 px and re-encoded as JPEG before base64 conversion.
 * Every DOM step is guarded — a failed compression never crashes the app.
 */

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const MAX_INPUT_BYTES = 20 * 1024 * 1024;
const MAX_EDGE = 1024;
const JPEG_QUALITY = 0.82;

export interface CompressedImage {
  /** Ready-to-render jpeg data URL. */
  dataUrl: string;
  /** Raw base64 without the `data:image/...;base64,` prefix. */
  base64: string;
  mimeType: string;
  width: number;
  height: number;
  approxKb: number;
  fileName: string;
}

export function validateImageFile(file: File | null | undefined): string | null {
  if (!file) return "No file was selected.";
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return "Unsupported file type. Please use a JPG, PNG or WebP image.";
  }
  if (file.size === 0) return "That file looks empty. Try another photo.";
  if (file.size > MAX_INPUT_BYTES) return "That photo is larger than 20 MB. Please pick a smaller one.";
  return null;
}

export function splitDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const comma = dataUrl.indexOf(",");
  if (comma === -1) throw new Error("Malformed data URL");
  const header = dataUrl.slice(0, comma);
  const base64 = dataUrl.slice(comma + 1);
  const match = /data:([^;]+);base64/.exec(header);
  return { mimeType: match?.[1] ?? "image/jpeg", base64 };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The image could not be decoded."));
    image.src = src;
  });
}

function fitWithin(width: number, height: number, maxEdge: number) {
  if (width <= 0 || height <= 0) {
    throw new Error("The image has invalid dimensions.");
  }
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function canvasToJpegDataUrl(source: CanvasImageSource, width: number, height: number, quality: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  // White base keeps transparent PNGs from turning black in JPEG.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Compress an uploaded file into a small base64 JPEG payload. */
export async function compressImageFile(file: File): Promise<CompressedImage> {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImageElement(objectUrl);
    const size = fitWithin(image.naturalWidth, image.naturalHeight, MAX_EDGE);
    const dataUrl = canvasToJpegDataUrl(image, size.width, size.height, JPEG_QUALITY);
    const { mimeType, base64 } = splitDataUrl(dataUrl);
    return {
      dataUrl,
      base64,
      mimeType,
      width: size.width,
      height: size.height,
      approxKb: Math.max(1, Math.round((base64.length * 3) / 4 / 1024)),
      fileName: file.name || "photo.jpg",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Shrink an existing data URL for use as a history thumbnail.
 * Returns null instead of throwing when the browser can't decode the image.
 */
export async function downscaleDataUrl(
  dataUrl: string,
  maxEdge = 220,
  quality = 0.7,
): Promise<string | null> {
  try {
    const image = await loadImageElement(dataUrl);
    const size = fitWithin(image.naturalWidth, image.naturalHeight, maxEdge);
    return canvasToJpegDataUrl(image, size.width, size.height, quality);
  } catch {
    return null;
  }
}
```

## src/utils/storage.ts

**Role:** Validated localStorage for history and stats.  
**Size:** 75 lines

```ts
import { DISPOSAL_CATEGORIES, type DisposalCategory, type ScanHistoryItem } from "../types/waste";

/**
 * localStorage is treated as untrusted input: anything can be in there after
 * an upgrade, a crash mid-write, or a user poking around in devtools.
 * Every read validates the shape and silently drops broken entries.
 */
const STORAGE_KEY = "ecolens.scanHistory.v1";
const MAX_ITEMS = 12;

function isCategory(value: unknown): value is DisposalCategory {
  return typeof value === "string" && DISPOSAL_CATEGORIES.includes(value as DisposalCategory);
}

function isValidItem(value: unknown): value is ScanHistoryItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<ScanHistoryItem>;
  if (typeof item.id !== "string" || !item.id) return false;
  if (typeof item.createdAt !== "number" || !Number.isFinite(item.createdAt)) return false;
  if (item.mode !== "image" && item.mode !== "text" && item.mode !== "sample") return false;
  if (item.source !== "gemini" && item.source !== "fallback") return false;
  if (item.thumbnail !== null && typeof item.thumbnail !== "string") return false;
  const result = item.result;
  if (!result || typeof result !== "object") return false;
  return (
    typeof result.itemName === "string" &&
    Array.isArray(result.materialsDetected) &&
    Array.isArray(result.actionSteps) &&
    isCategory(result.disposalCategory) &&
    typeof result.confidence === "number" &&
    typeof result.commonMistake === "string" &&
    typeof result.upcycleIdea === "string" &&
    typeof result.co2SavedKg === "number"
  );
}

export function loadHistory(): ScanHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidItem).slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

export function saveHistory(items: ScanHistoryItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // Quota exceeded or storage disabled (private mode) — history is optional.
  }
}

export function clearHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function createHistoryId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Fall through to timestamp-based id.
  }
  return `scan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
```

## src/utils/auth.ts

**Role:** Local-only demo auth helpers.  
**Size:** 67 lines

```ts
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
```

## src/utils/categoryTheme.ts

**Role:** Colour + icon theme per disposal category.  
**Size:** 70 lines

```ts
import { Leaf, Recycle, Trash2, Truck, Zap, type LucideIcon } from "lucide-react";
import type { DisposalCategory } from "../types/waste";

export interface CategoryTheme {
  label: string;
  Icon: LucideIcon;
  /** Solid-ish badge used in result headers and history cards. */
  badge: string;
  /** Soft icon tile. */
  iconTile: string;
  /** Accent text color. */
  text: string;
  /** Confidence bar fill. */
  bar: string;
  /** Ambient glow blob behind the result header. */
  glow: string;
}

const THEMES: Record<DisposalCategory, CategoryTheme> = {
  Recycle: {
    label: "Recycle",
    Icon: Recycle,
    badge: "bg-blue-500/15 text-blue-300 ring-blue-400/30",
    iconTile: "bg-blue-500/15 text-blue-300 ring-blue-400/25",
    text: "text-blue-300",
    bar: "bg-blue-400",
    glow: "bg-blue-500/20",
  },
  Compost: {
    label: "Compost",
    Icon: Leaf,
    badge: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
    iconTile: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/25",
    text: "text-emerald-300",
    bar: "bg-emerald-400",
    glow: "bg-emerald-500/20",
  },
  "Landfill / Trash": {
    label: "Landfill / Trash",
    Icon: Trash2,
    badge: "bg-slate-500/15 text-slate-300 ring-slate-400/30",
    iconTile: "bg-slate-500/15 text-slate-300 ring-slate-400/25",
    text: "text-slate-300",
    bar: "bg-slate-400",
    glow: "bg-slate-500/15",
  },
  "E-Waste / Hazardous": {
    label: "E-Waste / Hazardous",
    Icon: Zap,
    badge: "bg-amber-500/15 text-amber-300 ring-amber-400/30",
    iconTile: "bg-amber-500/15 text-amber-300 ring-amber-400/25",
    text: "text-amber-300",
    bar: "bg-amber-400",
    glow: "bg-amber-500/20",
  },
  "Special Drop-Off": {
    label: "Special Drop-Off",
    Icon: Truck,
    badge: "bg-orange-500/15 text-orange-300 ring-orange-400/30",
    iconTile: "bg-orange-500/15 text-orange-300 ring-orange-400/25",
    text: "text-orange-300",
    bar: "bg-orange-400",
    glow: "bg-orange-500/20",
  },
};

export function getCategoryTheme(category: DisposalCategory): CategoryTheme {
  return THEMES[category] ?? THEMES["Landfill / Trash"];
}
```

## src/utils/format.ts

**Role:** Small formatting helpers.  
**Size:** 33 lines

```ts
export function formatCo2(kg: number): string {
  if (!Number.isFinite(kg) || kg <= 0) return "0 kg";
  if (kg < 0.01) return "<0.01 kg";
  if (kg >= 100) return `${Math.round(kg)} kg`;
  return `${kg.toFixed(2)} kg`;
}

export function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  if (!Number.isFinite(diffMs) || diffMs < 0) return "just now";
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatTimestamp(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Unknown time";
  }
}
```

## src/utils/pwa.ts

**Role:** Service worker registration + install prompt helpers.  
**Size:** 107 lines

```ts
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
```

## src/vite-env.d.ts

**Role:** Vite type references.  
**Size:** 10 lines

```ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GEMINI_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

---

# 5. PWA + public files

## public/manifest.webmanifest

**Role:** PWA manifest - name, icons, colours, shortcuts.  
**Size:** 58 lines

```json
{
  "id": "/",
  "name": "EcoLens AI 1 - Waste Sorting Assistant",
  "short_name": "EcoLens AI 1",
  "description": "Snap or describe any waste item and get the right bin, prep steps, a common mistake to avoid and an upcycle idea - powered by Gemini 3.5 Flash Lite vision.",
  "lang": "en",
  "dir": "ltr",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#050b08",
  "theme_color": "#050b08",
  "categories": ["utilities", "education", "productivity"],
  "prefer_related_applications": false,
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-192-maskable.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-512-maskable.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "Scan an item",
      "short_name": "Scan",
      "description": "Jump straight to the waste scanner",
      "url": "/#scanner",
      "icons": [{ "src": "/icons/icon-192.png", "sizes": "192x192" }]
    },
    {
      "name": "Which bin?",
      "short_name": "Bin guide",
      "description": "Open the five-bin reference guide",
      "url": "/#bin-guide",
      "icons": [{ "src": "/icons/icon-192.png", "sizes": "192x192" }]
    }
  ]
}
```

## public/sw.js

**Role:** Service worker - offline shell caching, versioned cache.  
**Size:** 137 lines

```js
/*
 * EcoLens AI service worker.
 *
 * Goal: once the app has been opened online, it keeps working offline —
 * including after the original server/laptop is switched off.
 *
 * Strategy:
 * - On install, cache index.html plus the hashed JS/CSS referenced by it.
 * - Navigations: network-first, fall back to the cached shell.
 * - Same-origin GETs: cache-first with ignoreVary, then network (and cache it).
 * - Cross-origin requests (Gemini API) are never intercepted or cached.
 */

const VERSION = "ecolens-v14";
const CACHE = `${VERSION}-app`;

async function cacheIndexAndAssets() {
  const cache = await caches.open(CACHE);

  // Fetch the shell fresh so we always capture the current hashed asset names.
  let html = "";
  try {
    const response = await fetch("/index.html", { cache: "reload" });
    if (response && response.ok) {
      await cache.put("/index.html", response.clone());
      await cache.put("/", response.clone());
      html = await response.text();
    }
  } catch {
    // If the network is unavailable during install, keep whatever is cached.
    const cached = (await cache.match("/index.html")) || (await cache.match("/"));
    if (cached) html = await cached.text();
  }

  const assetUrls = new Set();
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    assetUrls.add(match[1]);
  }

  const staticUrls = [
    "/manifest.webmanifest",
    "/icons/icon-192.png",
    "/icons/icon-512.png",
    "/icons/icon-192-maskable.png",
    "/icons/icon-512-maskable.png",
    "/icons/apple-touch-icon.png",
  ];

  await Promise.all(
    [...assetUrls, ...staticUrls].map((url) =>
      cache.add(new Request(url, { cache: "reload" })).catch(() => undefined),
    ),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await cacheIndexAndAssets();
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

async function networkFirstDocument(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put("/index.html", response.clone());
      await cache.put("/", response.clone());
    }
    return response;
  } catch {
    return (
      (await cache.match(request, { ignoreSearch: true, ignoreVary: true })) ||
      (await cache.match("/index.html", { ignoreVary: true })) ||
      (await cache.match("/", { ignoreVary: true })) ||
      new Response(
        '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>EcoLens AI</title></head><body style="font-family:system-ui;background:#020617;color:#e2e8f0;padding:2rem"><h1>EcoLens AI is offline</h1><p>Open the app once while online and it will keep working without a connection.</p></body></html>',
        { headers: { "Content-Type": "text/html; charset=utf-8" } },
      )
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;
  // The share link is generated on every launch — always read it from the network.
  if (url.pathname === "/share.json") return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstDocument(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});

// Allow the page to trigger an immediate update after a redeploy.
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
```

## public/robots.txt

**Role:** Crawler rules.  
**Size:** 3 lines

```text
User-agent: *
Allow: /
```

---

# 6. Build, scripts + config

## package.json

**Role:** Dependencies, npm scripts and app metadata.  
**Size:** 29 lines

```json
{
  "name": "ecolens-ai",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "description": "EcoLens AI - snap a photo, sort any waste with Gemini 3.5 Flash Lite vision.",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "build:offline": "npm run build && node scripts/build-single-file.mjs",
    "preview": "vite preview"
  },
  "dependencies": {
    "@google/genai": "^1.30.0",
    "lucide-react": "^0.554.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.17",
    "@types/react": "^19.2.2",
    "@types/react-dom": "^19.2.2",
    "@vitejs/plugin-react": "^5.1.0",
    "tailwindcss": "^4.1.17",
    "typescript": "~5.9.3",
    "vite": "^7.2.2"
  }
}
```

## vite.config.ts

**Role:** Vite + React + Tailwind build configuration.  
**Size:** 11 lines

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Allow phone/LAN access and HTTPS share tunnels (Cloudflare quick tunnels, etc.).
  server: { host: true, allowedHosts: true },
  preview: { host: true, allowedHosts: true },
});
```

## tsconfig.json

**Role:** TypeScript project references.  
**Size:** 8 lines

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

## tsconfig.app.json

**Role:** TypeScript rules for the app source.  
**Size:** 27 lines

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
```

## tsconfig.node.json

**Role:** TypeScript rules for build tooling.  
**Size:** 25 lines

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}
```

## scripts/build-single-file.mjs

**Role:** Builds the portable dist-offline/EcoLens-AI.html file.  
**Size:** 68 lines

```js
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const distDir = path.resolve("dist");
const outDir = path.resolve("dist-offline");
const outFile = path.join(outDir, "EcoLens-AI.html");

async function replaceAsync(input, regex, replacer) {
  const jobs = [];
  input.replace(regex, (...args) => {
    jobs.push(Promise.resolve(replacer(...args)));
    return "";
  });
  const results = await Promise.all(jobs);
  let index = 0;
  return input.replace(regex, () => results[index++]);
}

function readDist(url) {
  const relative = url.replace(/^\//, "").split("?")[0];
  return path.join(distDir, relative);
}

if (!existsSync(path.join(distDir, "index.html"))) {
  console.error("dist/index.html not found. Run `npm run build` first.");
  process.exit(1);
}

let html = await readFile(path.join(distDir, "index.html"), "utf8");

html = await replaceAsync(
  html,
  /<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
  async (match, href) => {
    const file = readDist(href);
    if (!existsSync(file)) return match;
    const css = await readFile(file, "utf8");
    return `<style>${css}</style>`;
  },
);

html = await replaceAsync(
  html,
  /<script[^>]+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
  async (match, src) => {
    const file = readDist(src);
    if (!existsSync(file)) return match;
    const js = await readFile(file, "utf8");
    return `<script type="module">${js.replace(/<\/script>/gi, "<\\/script>")}</script>`;
  },
);

html = html.replace(/\s*<link[^>]+rel="manifest"[^>]*>/g, "");
html = html.replace(/\s*<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]*>/g, "");

const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23059669'/%3E%3Cpath d='M46 18c0 14-9 24-24 24-2 0-4-.4-6-1 1-15 10-23 24-23h6z' fill='%23ecfdf5'/%3E%3Cpath d='M20 46c5-9 11-15 20-20' stroke='%23059669' stroke-width='3' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";
html = html.replace("</head>", `    <link rel="icon" href="${favicon}" />\n  </head>`);

await mkdir(outDir, { recursive: true });
await writeFile(outFile, html, "utf8");

console.log(
  `Portable single-file build written to ${outFile} (${Math.round(html.length / 1024)} KB).`,
);
console.log("Share this one HTML file — it opens in any modern browser with a double-click.");
```

## scripts/share-online.ps1

**Role:** Developer-only temporary HTTPS tunnel for previewing a local build.  
**Size:** 281 lines

```powershell
<#
  EcoLens AI - one-click public share launcher.

  What it does:
    1. Makes sure the app is built (installs deps / builds only if missing).
    2. Starts the production preview server on port 5199.
    3. Starts a Cloudflare quick tunnel, giving an HTTPS link that works on any
       phone or laptop (needed for camera access + "Install app").
    4. Writes the live link to dist/share.json so the app itself can show,
       copy and share it from the "Share & install" section.

  Closing this window stops the tunnel and the server. After another device has
  opened the link once, the installed app keeps working offline on that device.
#>

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
try { $Host.UI.RawUI.WindowTitle = 'EcoLens AI - Share Online (keep open)' } catch {}

$Port = 5199
$ShareFile = Join-Path $Root 'dist\share.json'
$PidFile = Join-Path $Root 'tools\cloudflared.pid'
$UrlFile = Join-Path $Root 'tools\public-url.txt'
$CfExe = Join-Path $Root 'tools\cloudflared.exe'
$LogDir = Join-Path $env:TEMP 'ecolens-share'
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

function Write-Step([string]$Text) { Write-Host $Text -ForegroundColor Cyan }
function Write-Ok([string]$Text) { Write-Host $Text -ForegroundColor Green }
function Write-Warn([string]$Text) { Write-Host $Text -ForegroundColor Yellow }
function Write-Err([string]$Text) { Write-Host $Text -ForegroundColor Red }

function Test-Port([int]$TargetPort) {
  $client = New-Object System.Net.Sockets.TcpClient
  try {
    $client.Connect('127.0.0.1', $TargetPort)
    return $true
  } catch {
    return $false
  } finally {
    $client.Dispose()
  }
}

function Write-Utf8NoBom([string]$Path, [string]$Text) {
  $encoding = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Text, $encoding)
}

function Save-ShareLink([string]$Url) {
  $payload = '{"url":"' + $Url + '","startedAt":"' + (Get-Date).ToUniversalTime().ToString('o') + '"}'
  Write-Utf8NoBom $ShareFile $payload
  Write-Utf8NoBom $UrlFile $Url
}

Write-Host ''
Write-Host '  ==========================================================' -ForegroundColor DarkGray
Write-Host '   EcoLens AI - public share link' -ForegroundColor White
Write-Host '  ==========================================================' -ForegroundColor DarkGray
Write-Host ''

# ---------------------------------------------------------------- Node runtime
$NodeHome = Join-Path $Root 'runtime\node'
if (-not (Test-Path (Join-Path $NodeHome 'node.exe'))) {
  $NodeHome = Join-Path $env:LOCALAPPDATA 'Programs\nodejs'
}
if (Test-Path (Join-Path $NodeHome 'node.exe')) {
  $env:Path = $NodeHome + ';' + $env:Path
  $NodeExe = Join-Path $NodeHome 'node.exe'
  $NpmCmd = Join-Path $NodeHome 'npm.cmd'
} else {
  $nodeCmd = Get-Command node.exe -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    Write-Err 'Node.js was not found. Install Node.js 20+ from https://nodejs.org and run SHARE-ONLINE.cmd again.'
    Write-Host ''
    Read-Host 'Press Enter to close'
    exit 1
  }
  $NodeExe = $nodeCmd.Source
  $npmCmdInfo = Get-Command npm.cmd -ErrorAction SilentlyContinue
  if ($npmCmdInfo) { $NpmCmd = $npmCmdInfo.Source } else { $NpmCmd = 'npm.cmd' }
}

# ------------------------------------------------------------------ Dependencies
$ViteEntry = Join-Path $Root 'node_modules\vite\bin\vite.js'
if (-not (Test-Path $ViteEntry)) {
  Write-Step ' First run: installing dependencies (1-2 minutes)...'
  & $NpmCmd install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) {
    Write-Err ' Dependency install failed. Check your internet connection and try again.'
    Read-Host 'Press Enter to close'
    exit 1
  }
}

# ----------------------------------------------------------------------- Build
if (-not (Test-Path (Join-Path $Root 'dist\index.html'))) {
  Write-Step ' First run: building the installable app...'
  & $NpmCmd run build
  if ($LASTEXITCODE -ne 0) {
    Write-Err ' Build failed. See the messages above.'
    Read-Host 'Press Enter to close'
    exit 1
  }
}

# -------------------------------------------------------------- Preview server
$PreviewProc = $null
if (Test-Port $Port) {
  Write-Ok " App server already running on port $Port - reusing it."
} else {
  Write-Step ' Starting the app server...'
  $previewOut = Join-Path $LogDir 'preview.log'
  $previewErr = Join-Path $LogDir 'preview.err.log'
  $PreviewProc = Start-Process -FilePath $NodeExe `
    -ArgumentList ('"' + $ViteEntry + '" preview --host 0.0.0.0 --port ' + $Port + ' --strictPort') `
    -WorkingDirectory $Root -NoNewWindow -PassThru `
    -RedirectStandardOutput $previewOut -RedirectStandardError $previewErr

  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-Port $Port) { $ready = $true; break }
    if ($PreviewProc.HasExited) { break }
  }
  if (-not $ready) {
    Write-Err ' The app server did not start. Details:'
    if (Test-Path $previewErr) { Get-Content $previewErr -Tail 20 | ForEach-Object { Write-Host $_ } }
    if ($PreviewProc -and -not $PreviewProc.HasExited) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
    Read-Host 'Press Enter to close'
    exit 1
  }
  Write-Ok " App server ready on port $Port."
}

# ------------------------------------------------------------------ cloudflared
if (-not (Test-Path $CfExe)) {
  Write-Step ' Downloading the secure tunnel helper (one time, ~55 MB)...'
  try {
    Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $CfExe -UseBasicParsing -TimeoutSec 300
  } catch {
    Write-Err ' Could not download the tunnel helper. Check your internet connection.'
    Write-Err (' ' + $_.Exception.Message)
    if ($PreviewProc) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
    Read-Host 'Press Enter to close'
    exit 1
  }
}

# Reuse an existing tunnel started by this folder, if it is still healthy.
$TunnelProc = $null
$ExistingUrl = ''
if (Test-Path $PidFile) {
  $oldPid = (Get-Content $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
  if ($oldPid -match '^\d+$') {
    $old = Get-Process -Id ([int]$oldPid) -ErrorAction SilentlyContinue
    if ($old -and $old.ProcessName -like 'cloudflared*') {
      if (Test-Path $UrlFile) { $ExistingUrl = (Get-Content $UrlFile -ErrorAction SilentlyContinue | Select-Object -First 1) }
      if ($ExistingUrl -match '^https://') { $TunnelProc = $old }
    }
  }
}

if ($TunnelProc) {
  Write-Ok ' Reusing the tunnel that is already running.'
  Save-ShareLink $ExistingUrl
  $PublicUrl = $ExistingUrl
} else {
  if (Test-Path $PidFile) { Remove-Item $PidFile -Force -ErrorAction SilentlyContinue }
  if (Test-Path $UrlFile) { Remove-Item $UrlFile -Force -ErrorAction SilentlyContinue }
  if (Test-Path $ShareFile) { Remove-Item $ShareFile -Force -ErrorAction SilentlyContinue }

  Write-Step ' Opening a secure public link (10-20 seconds)...'
  $cfOut = Join-Path $LogDir 'cloudflared.log'
  $cfErr = Join-Path $LogDir 'cloudflared.err.log'

  $PublicUrl = ''
  $attempt = 0
  while (-not $PublicUrl -and $attempt -lt 4) {
    $attempt++
    if (Test-Path $cfOut) { Remove-Item $cfOut -Force -ErrorAction SilentlyContinue }
    if (Test-Path $cfErr) { Remove-Item $cfErr -Force -ErrorAction SilentlyContinue }

    $TunnelProc = Start-Process -FilePath $CfExe `
      -ArgumentList ('tunnel --url http://127.0.0.1:' + $Port + ' --no-autoupdate') `
      -WorkingDirectory $Root -NoNewWindow -PassThru `
      -RedirectStandardOutput $cfOut -RedirectStandardError $cfErr
    Set-Content -Path $PidFile -Value $TunnelProc.Id -Encoding ascii

    for ($i = 0; $i -lt 45; $i++) {
      Start-Sleep -Seconds 1
      $text = ''
      if (Test-Path $cfOut) { $text += (Get-Content $cfOut -Raw -ErrorAction SilentlyContinue) }
      if (Test-Path $cfErr) { $text += (Get-Content $cfErr -Raw -ErrorAction SilentlyContinue) }
      $match = [regex]::Match($text, 'https://(?!api\.)[a-z0-9]+(?:-[a-z0-9]+){2,}\.trycloudflare\.com')
      if ($match.Success) { $PublicUrl = $match.Value; break }
      if ($TunnelProc.HasExited) { break }
    }

    if (-not $PublicUrl) {
      if ($TunnelProc -and -not $TunnelProc.HasExited) {
        Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue
      }
      if ($attempt -lt 4) {
        Write-Warn (" Tunnel attempt $attempt failed - retrying...")
        Start-Sleep -Seconds 3
      }
    }
  }

  if (-not $PublicUrl) {
    Write-Err ' The public link could not be created (network/firewall blocked the tunnel).'
    if (Test-Path $cfErr) { Get-Content $cfErr -Tail 15 | ForEach-Object { Write-Host $_ } }
    if ($TunnelProc -and -not $TunnelProc.HasExited) { Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue }
    if ($PreviewProc) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
    Read-Host 'Press Enter to close'
    exit 1
  }

  Save-ShareLink $PublicUrl
}

try { Set-Clipboard -Value $PublicUrl } catch {}

# ---------------------------------------------------------------- Ready banner
Write-Host ''
Write-Host '  ==========================================================' -ForegroundColor Green
Write-Host '   YOUR PUBLIC LINK (works on any phone / laptop)' -ForegroundColor Green
Write-Host ''
Write-Host ('   ' + $PublicUrl) -ForegroundColor Yellow
Write-Host ''
Write-Host '   Copied to clipboard. Paste it in WhatsApp or email.' -ForegroundColor Green
Write-Host '  ==========================================================' -ForegroundColor Green
Write-Host ''
Write-Host '  On the other device: open the link, then'
Write-Host '    Android : menu (three dots) -> Install app'
Write-Host '    iPhone  : Share -> Add to Home Screen'
Write-Host '    Laptop  : install icon in Chrome/Edge address bar'
Write-Host ''
Write-Host '  Keep THIS window open while the other device opens the link.'
Write-Host '  The app shows this same link in its "Share & install" section.'
Write-Host ''

Start-Process ('http://127.0.0.1:' + $Port + '/#share') | Out-Null

Write-Host '  Press Ctrl+C (or close this window) to stop sharing.' -ForegroundColor DarkGray
Write-Host ''

# --------------------------------------------------------------- Keep-alive loop
$lastNotice = Get-Date
try {
  while ($true) {
    Start-Sleep -Seconds 3
    if ($TunnelProc.HasExited) {
      Write-Warn ' The public link stopped. Run SHARE-ONLINE.cmd again to get a new link.'
      break
    }
    if ($PreviewProc -and $PreviewProc.HasExited) {
      Write-Warn ' The app server stopped. Run SHARE-ONLINE.cmd again.'
      break
    }
    if (((Get-Date) - $lastNotice).TotalSeconds -ge 60) {
      Write-Host ('  Link live: ' + $PublicUrl + '   (keep this window open)') -ForegroundColor DarkGray
      $lastNotice = Get-Date
    }
  }
} finally {
  Write-Host ''
  Write-Step ' Stopping the public link...'
  if ($TunnelProc -and -not $TunnelProc.HasExited) { Stop-Process -Id $TunnelProc.Id -Force -ErrorAction SilentlyContinue }
  if ($PreviewProc -and -not $PreviewProc.HasExited) { Stop-Process -Id $PreviewProc.Id -Force -ErrorAction SilentlyContinue }
  Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
  Remove-Item $UrlFile -Force -ErrorAction SilentlyContinue
  Remove-Item $ShareFile -Force -ErrorAction SilentlyContinue
  Write-Ok ' Sharing stopped.'
}

Read-Host 'Press Enter to close'
```

## START-ECOLENS.cmd

**Role:** Windows launcher - builds if needed, serves the production app locally.  
**Size:** 80 lines

```bat
@echo off
setlocal enabledelayedexpansion
title EcoLens AI
cd /d "%~dp0"

rem Prefer the bundled Node runtime so this folder works even without Node installed.
set "NODE_HOME=%~dp0runtime\node"
if not exist "%NODE_HOME%\node.exe" set "NODE_HOME=%LOCALAPPDATA%\Programs\nodejs"

if exist "%NODE_HOME%\node.exe" (
  set "PATH=%NODE_HOME%;%PATH%"
) else (
  where node >nul 2>nul
  if errorlevel 1 (
    echo.
    echo  Node.js was not found.
    echo  Install Node.js 20+ from https://nodejs.org and run this file again.
    echo.
    pause
    exit /b 1
  )
)

if not exist "node_modules\vite\bin\vite.js" (
  echo.
  echo  First run: installing dependencies. This may take a minute...
  echo.
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo  Dependency install failed. Please check your internet connection.
    echo.
    pause
    exit /b 1
  )
)

if not exist "dist\index.html" (
  echo.
  echo  First run: building the installable app...
  echo.
  call npm.cmd run build
  if errorlevel 1 (
    echo.
    echo  Build failed. Please check the messages above.
    echo.
    pause
    exit /b 1
  )
)

set "LANIP="
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "$r = Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1; if ($r) { (Get-NetIPAddress -InterfaceIndex $r.InterfaceIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty IPAddress) }"`) do set "LANIP=%%i"

echo.
echo  ============================================
echo   EcoLens AI - starting the app...
echo.
echo   This laptop:  http://127.0.0.1:5199
if defined LANIP echo   Phone/tablet: http://!LANIP!:5199
if defined LANIP echo                 - open on the same Wi-Fi network -
echo.
echo   Install as an app: look for the Install icon in
echo   Chrome or Edge's address bar, or use Edge menu
echo   ^> Apps ^> Install this site as an app.
echo.
echo   Share with a phone or another laptop:
echo   permanent link: https://ecolens-ai-1.netlify.app
echo   (for a temporary test link, run SHARE-ONLINE.cmd)
echo.
echo   Keep this window open. Close it to stop the app.
echo  ============================================
echo.

call npm.cmd run preview -- --host 0.0.0.0 --port 5199 --strictPort --open

echo.
echo  EcoLens AI has stopped.
pause
```

## SHARE-ONLINE.cmd

**Role:** Windows wrapper for the developer tunnel script.  
**Size:** 16 lines

```bat
@echo off
setlocal
title EcoLens AI - Share Online
cd /d "%~dp0"

echo.
echo  EcoLens AI - creating a public link you can share...
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\share-online.ps1"
if errorlevel 1 (
  echo.
  echo  Sharing could not start. Read the message above, then try again.
  pause
)
```

## .env.example

**Role:** Example environment file (placeholder only).  
**Size:** 2 lines

```text
VITE_GEMINI_API_KEY=your_api_key_here
```

## .gitignore

**Role:** Files kept out of git (node_modules, dist, .env).  
**Size:** 34 lines

```text
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Dependencies & build output
node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Local secrets
.env
.env.local
.env.*.local

# Local Netlify folder
.netlify
```

---

# 7. Docs + assets (reference)

## README.md

**Role:** Project file.  
**Size:** 414 lines

```md
# EcoLens AI 🌿

**Snap it. Sort it. Save the planet.**

EcoLens AI is a hackathon-ready waste-sorting assistant. Point your camera at any item — a greasy
pizza box, a poly-lined coffee cup, a frayed charger, a mystery aerosol can — or simply type what
it is. Gemini 3.5 Flash Lite reads the photo, identifies the materials, picks the right bin and returns a
step-by-step disposal plan as **strict structured JSON**.

Built with React + Vite + TypeScript + Tailwind CSS, using the official
[`@google/genai`](https://www.npmjs.com/package/@google/genai) SDK.

## 🌍 Live app (permanent link)

**<https://ecolens-ai-1.netlify.app>**

This link works on any phone or laptop, even when your own computer is off, and can be installed as
an app from the browser. **Real Gemini analysis is already built in** — just open the link and scan;
no key is needed. If you ever want to use a different Gemini key, open **AI Settings** (gear icon in
the header) and paste your own; it overrides the built-in key for that browser only.

**GitHub repository:** <https://github.com/rishiisharma1100-cpu/hackverse-bhopal-ecolens-ai-1>

## 📦 Download the ready-to-run ZIP

The GitHub **Code -> Download ZIP** button gives you the complete source. If you want a package that
works without installing anything, download the latest release ZIP:

**<https://github.com/rishiisharma1100-cpu/hackverse-bhopal-ecolens-ai-1/releases/latest>**

Inside the release ZIP:

| Path | What it is |
| --- | --- |
| `dist-offline/EcoLens-AI.html` | Double-click to run the full app offline - no Node, no install |
| `dist/` | Ready-to-deploy production website build |
| `src/`, `public/`, configs | Complete source code used for the build |

**About the API key in the download:** the live link below has Gemini built in, so it needs no key.
To keep this public repository safe, the downloadable ZIP is built **without** a Gemini API key. It
runs the offline fallback engine out of the box, and you can enable live Gemini by opening **AI
Settings** and pasting your own free key from
<https://aistudio.google.com/apikey> (stored only in that browser).

The **live app** is always available at <https://ecolens-ai-1.netlify.app>.

---

## Why this matters

Recycling labels are inconsistent and confusing. A single greasy pizza box can contaminate a whole
paper batch, and batteries or aerosols in the wrong bin can start fires. EcoLens turns that guesswork
into a clear, colour-coded answer with practical prep steps, the most common mistake, and a creative
reuse idea — all in seconds.

---

## Features

- **Beginner-friendly by design** — a 3-step "How it works" strip, plain-language labels, and a
  full five-bin reference guide, so anyone can use it without instructions.
- **Real Gemini out of the box** — the deployed build ships with the Gemini 3.5 Flash Lite key
  configured, so scanning just works. **AI Settings** lets you override it with your own key
  (stored in that browser only) or remove it to switch back to the demo engine.
- **Fast, polished UI** — lazy-loaded Gemini SDK (initial JS ~350 KB instead of ~630 KB), a static
  aurora-glass background with no heavy blur filters, and a Windows-style frosted-glass panel design
  that stays smooth on phones and low-end laptops.
- **Installable app (PWA)** — add it to a phone's home screen or install it as a desktop app. The
  app opens full-screen, launches from its own icon and keeps working offline after the first load.
- **Sign-in screen** — polished local demo auth (sign in, create account, or continue as guest).
  Sessions persist in this browser only; passwords are never stored or transmitted.
- **Multimodal scanner** — upload, drag-drop or use the phone camera. Photos are resized to a
  1024 px JPEG in the browser before base64 conversion, so 12 MP camera files never blow the payload.
- **Smart text mode** — the exact same structured schema for rapid-fire edge cases ("empty aerosol
  deodorant can", "broken phone charger").
- **Structured output** — `responseMimeType: "application/json"` + a strict `responseSchema`.
  The UI never parses free text, and every field is validated and clamped client-side.
- **4 one-click demo presets** — inline SVG thumbnails and hand-written fallback results, so the
  demo works with **zero network and zero uploads**.
- **Zero-crash design** — file validation, image compression guards, timeout + `try/catch` around
  every API call, defensive JSON parsing, validated `localStorage`, and a top-level Error Boundary.
- **Automatic demo fallback** — no API key, rate limit, network failure or bad JSON? A deterministic
  keyword engine answers instead, with a subtle amber banner explaining the fallback.
- **Eco-impact tracking** — session counter for items scanned and estimated CO₂ avoided, persisted
  locally in the scan history.
- **Interactive checklist** — tick off prep steps; progress and a "ready to sort" confirmation.
- **Accessible + responsive** — keyboard-friendly upload, focus rings, ARIA labels, reduced-motion
  support, mobile-first layout, and a Lighthouse score of 100 for Accessibility, Best Practices and
  SEO.

---

## Quick start

Requires **Node.js 20+**.

```bash
# 1. install dependencies
npm install

# 2. (optional) add a build-time Gemini key, or skip and paste it in the app UI
#    copy .env.example to .env and paste a key from https://aistudio.google.com/apikey
#    Windows PowerShell:
Copy-Item .env.example .env

# 3. run the dev server
npm run dev
```

> **Easiest way to go live with Gemini:** run the app and use **AI Settings** in the header. The key
> is saved in `localStorage` and overrides the build-time `VITE_GEMINI_API_KEY`, so no rebuild or
> redeploy is needed — this is how live Gemini works on the public Netlify link.

Open the printed URL (usually `http://localhost:5173`).

> **Windows note:** if PowerShell blocks `npm.ps1` with a script-execution error, run
> `npm.cmd run dev` instead, or double-click `START-ECOLENS.cmd`. If port 5173 is already taken,
> Vite picks the next free port — use the URL it prints.
>
> Without a key the app still runs perfectly in **Demo Fallback Mode** using the local analyzer.

### Build for production

```bash
npm run build      # type-checks with tsc, then bundles with Vite
npm run preview    # serve the production build locally
```

Deploy the `dist/` folder to Vercel, Netlify, Cloudflare Pages or any static host. Add
`VITE_GEMINI_API_KEY` as an environment variable in the host's dashboard and redeploy.

---

## Install and share it as an app (phone + laptop)

EcoLens is a **Progressive Web App (PWA)** — one codebase, no app store, no installer file, no
"unknown publisher" warning. It installs from a link and then works offline.

### Fastest way to send it to someone (recommended)

**Use the permanent link: <https://ecolens-ai-1.netlify.app>** — paste it into WhatsApp / email /
Telegram. **The same URL is the install link**, and it works anywhere, any time, even when your
laptop is off.

On the other device, open the link, then install it:

- **Android (Chrome):** ⋮ menu → **Install app**
- **iPhone / iPad (Safari):** Share → **Add to Home Screen**
- **Laptop (Chrome/Edge):** click the **install icon** in the address bar

After that first online open, the installed app keeps working **offline** on that device.

To turn on real Gemini analysis on any device, open **AI Settings** in the app and paste a free key.

### Developer-only: temporary tunnel

Only needed if you want to preview a **brand-new local build** on another device *before* deploying
it. The app's own **Share & install** card always shows the permanent Netlify link, not this tunnel.

1. Double-click **`SHARE-ONLINE.cmd`**.
2. Wait 10–20 seconds. A yellow `https://something.trycloudflare.com` link is printed and copied to
   your clipboard.
3. Open that link on the other device for a quick check.

> The tunnel is served from your laptop, so keep the `SHARE-ONLINE.cmd` window open while the other
> device loads it. Closing the window stops the tunnel link. For normal sharing and installing,
> always use the permanent Netlify link above.

### Laptop only (no link needed)

1. Double-click `START-ECOLENS.cmd` (or the **EcoLens AI** desktop shortcut). It builds if needed,
   then serves the production app at `http://127.0.0.1:5199`.
2. Click the **install icon** in the address bar (or **menu → Apps → Install this site as an app**).
3. EcoLens opens in its own window with its own icon and works offline.

### Phone on the same Wi-Fi

1. Keep the `START-ECOLENS.cmd` window open — it prints a **Phone/tablet** URL such as
   `http://192.168.1.42:5199`.
2. Open it on your phone: presets, text scan, camera and history all work.
3. For home-screen install, use the permanent HTTPS link (<https://ecolens-ai-1.netlify.app>) —
   install requires HTTPS.

> If Windows Firewall asks, allow Node.js on **private networks**.

### Permanent public link (already deployed)

The app is live at **<https://ecolens-ai-1.netlify.app>** on Netlify. To publish an updated build:

```bash
npm run build
npx netlify deploy --prod --dir dist --site f12528a6-b51f-43e4-898f-3bc7f027146a
```

(or drag the whole `dist` folder onto <https://app.netlify.com/drop> after logging in).

Live Gemini on the public link does **not** need a rebuild: open **AI Settings** in the app and save
your key once per device. Alternatively set `VITE_GEMINI_API_KEY` in the host's environment variables
before building.

### Need to send it without any internet host?

`dist-offline/EcoLens-AI.html` is one self-contained file (CSS + JS inlined, ~413 KB). Send it on
WhatsApp/email; it opens by double-click in any browser. It runs fully offline, but home-screen
installation is not available from a local file.

### What the PWA includes

- `public/manifest.webmanifest` — name, icons, theme colours, app shortcuts (Scan / Bin guide).
- `public/sw.js` — caches the app shell and the hashed JS/CSS on install; navigation is
  network-first with an offline fallback; Gemini calls and `/share.json` are never cached.
- `public/icons/` — 192/512 PNG icons plus maskable and Apple touch variants.
- A friendly in-app install banner (`InstallPrompt.tsx`) with native install on Chrome/Edge and
  step-by-step instructions on iOS.
- `scripts/share-online.ps1` — optional temporary HTTPS tunnel (preview server + Cloudflare),
  used only to test a brand-new local build before deploying. The in-app share card always shows the
  permanent Netlify link, so it is also the install link.

### Starting completely from scratch

If you want to recreate the scaffold instead of using this folder:

```bash
npm create vite@latest ecolens-ai -- --template react-ts
cd ecolens-ai
npm install
npm install @google/genai lucide-react
npm install -D tailwindcss @tailwindcss/vite
```

Then add `tailwindcss()` to the plugins array in `vite.config.ts`, import `./index.css` in
`src/main.tsx`, and put `@import "tailwindcss";` at the top of `src/index.css` (Tailwind v4 setup).

---

## Using the app (first-time friendly)

1. **Add your item** — drop a photo, take one with your camera, or switch to **Describe it** and
   type something like `empty aerosol deodorant can`.
2. **Press Analyze** — EcoLens identifies the materials and picks one of five colour-coded routes.
3. **Follow "What to do next"** — tick each prep step. All ticked means the item is ready to sort.

The result card also tells you the exact route (e.g. *Blue recycling bin · clean, dry, loose*),
the most common mistake, a reuse idea and the estimated CO₂ avoided. Not sure about an item you
are holding? Scroll to **Which bin does it go in?** for the full reference, or click any sample
chip for a one-click demo.

---

## Project structure

```text
ecolens-ai/
├─ .env.example              # VITE_GEMINI_API_KEY placeholder
├─ .gitignore
├─ index.html                # meta tags, PWA manifest links, app icons
├─ package.json
├─ README.md
├─ SHARE-ONLINE.cmd          # one-click public HTTPS link for other devices
├─ START-HERE.txt            # plain-language quick guide (share / install / fix)
├─ public/
│  ├─ icons/                 # 192/512/maskable/apple-touch PNG app icons
│  ├─ manifest.webmanifest   # installable-app metadata + shortcuts
│  ├─ robots.txt             # allows crawlers / Lighthouse SEO
│  └─ sw.js                  # offline app-shell service worker
├─ scripts/
│  ├─ build-single-file.mjs  # builds dist-offline/EcoLens-AI.html (one shareable file)
│  └─ share-online.ps1       # preview server + Cloudflare tunnel + share.json
├─ START-ECOLENS.cmd        # one-click launcher (bundled Node, port 5199, installable build)
├─ tsconfig.json
├─ tsconfig.app.json
├─ tsconfig.node.json
├─ vite.config.ts            # React + Tailwind v4, LAN/tunnel host allow-list
└─ src/
   ├─ App.tsx                # auth gate, state orchestration, impact stats, layout
   ├─ main.tsx               # React root, Error Boundary, StrictMode
   ├─ index.css              # Tailwind import, theme, scan/shimmer animations
   ├─ vite-env.d.ts          # typed import.meta.env
   ├─ components/
   │  ├─ BinGuide.tsx        # five colour-coded routes, what goes in / stays out
   │  ├─ ErrorBoundary.tsx   # recoverable full-screen crash guard
   │  ├─ GeminiSettings.tsx  # AI Settings modal: save/remove your Gemini key
   │  ├─ HowItWorks.tsx      # 3-step beginner walkthrough
   │  ├─ InstallPrompt.tsx   # install banner (native prompt + iOS steps)
   │  ├─ Login.tsx           # sign in / create account / guest entry
   │  ├─ Navbar.tsx          # branding, session counters, account menu + sign out
   │  ├─ RecentScans.tsx     # localStorage-backed history strip
   │  ├─ ResultPanel.tsx     # bin badge, checklist, mistakes, upcycle card
   │  ├─ ScannerCard.tsx     # drag-drop, camera, text tab, sample chips
   │  └─ ShareApp.tsx        # copy/share live link + per-device install steps
   ├─ data/
   │  ├─ binGuide.ts         # plain-language reference for all five routes
   │  └─ samplePresets.ts    # 4 SVG thumbnails + realistic fallback results
   ├─ services/
   │  ├─ fallbackAnalysis.ts # dependency-free offline engine (ships in app shell)
   │  └─ geminiService.ts    # schema, prompt, parsing, live call (lazy chunk)
   ├─ types/
   │  ├─ auth.ts             # UserProfile shape for the demo session
   │  └─ waste.ts            # shared interfaces + category union
   └─ utils/
      ├─ auth.ts             # safe load/save/clear of the demo session
      ├─ categoryTheme.ts    # colour-coded bin badge themes
      ├─ format.ts           # CO₂ / relative time formatting
      ├─ geminiKey.ts        # runtime Gemini key load/save/subscribe
      ├─ imageHelper.ts      # validate, resize, compress, base64
      ├─ pwa.ts              # install prompt, standalone detection, SW registration
      └─ storage.ts          # safe localStorage read/write
```

---

## Sign-in / demo auth

The app opens on a login screen with three ways in:

- **Sign in** — any valid-looking email plus a 6+ character password.
- **Create account** — adds a display name and email; initials appear in the navbar.
- **Continue as guest** — one click, no details needed.

This is intentionally **front-end only**: it demonstrates the entry flow without pretending to have
a backend. Only `{ name, email, joinedAt }` is saved under `ecolens.user.v1` in `localStorage`;
passwords are never written anywhere. Sign out from the avatar menu in the top-right.

To wire real authentication, replace `src/utils/auth.ts` with your provider (Firebase Auth,
Supabase, Clerk, Auth0) and keep the `UserProfile` interface — `App.tsx` only cares about that
shape.

---

## How the Gemini integration works

The SDK is **lazy-loaded**: `App.tsx` imports `geminiService` dynamically only when an analysis runs,
so the initial app bundle stays small (Gemini adds a separate ~289 KB chunk, loaded on first scan).

`src/services/geminiService.ts` calls `gemini-3.5-flash-lite` with:

```ts
config: {
  systemInstruction: SYSTEM_INSTRUCTION,
  responseMimeType: "application/json",
  responseSchema: WASTE_SCHEMA,
  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, // fast vision scans (~1-4s)
}
```

The schema forces exactly one of five categories:

| Category              | Colour | Examples                                  |
| --------------------- | ------ | ----------------------------------------- |
| `Recycle`             | Blue   | PET bottles, jars, cans, clean cardboard  |
| `Compost`             | Green  | Food scraps, greasy pizza-box base        |
| `Landfill / Trash`    | Slate  | Poly-lined cups, chip bags, ceramics      |
| `E-Waste / Hazardous` | Amber  | Batteries, cables, bulbs, electronics     |
| `Special Drop-Off`    | Orange | Aerosols, chemicals, cartons, textiles    |

Every response is normalised before it reaches React: arrays are filtered, strings trimmed,
confidence clamped to 0–100, CO₂ estimates bounded, and a missing/invalid category falls back to the
trusted result. A model response can never crash the render tree.

### Runtime key (AI Settings)

`src/utils/geminiKey.ts` manages the key: it reads `VITE_GEMINI_API_KEY` as a build-time default,
but a key saved in the app under `ecolens.gemini.key.v1` always wins. The header badge shows
**Live Gemini** when a key is configured and **Demo Mode** when it is not; clicking either opens the
**AI Settings** modal (`src/components/GeminiSettings.tsx`) where the key can be pasted, revealed,
replaced or removed. Changes apply instantly, with no reload — that is what makes live Gemini work on
the deployed site. The key is per-device and only ever sent to Google.

### Fallback engine

`fallbackAnalyze()` in `src/services/fallbackAnalysis.ts` is deterministic and network-free. It
keyword-matches ~17 common waste streams (pizza box, coffee cup, charger, aerosol, battery, bulb,
glass, cans, cartons, cardboard, food, soft plastics, foam, snack pouches, ceramics, medicines,
textiles, chemicals) and returns the same `WasteAnalysisResult` shape as Gemini. This powers:

- the **Demo Mode** badge and "Connect Gemini" banner when no key is configured,
- graceful recovery from timeouts, rate limits, safety blocks or malformed JSON,
- the single-file `file://` build, where the lazy Gemini chunk is unavailable,
- a guaranteed working 1-click demo even on hackathon Wi-Fi.

---

## Suggested 60-second judge demo

1. Sign in as a guest (or create an account) to show the entry flow and the personalised navbar.
2. Click **Greasy pizza box** → green Compost badge, split-disposal steps and the "never whole box in
   recycling" warning.
3. Click **Coffee cup** → slate Landfill badge, showing nuanced multi-layer packaging logic.
4. Click **Phone charger** → amber E-Waste badge with the "cables shut sorting plants" mistake.
5. Type `empty aerosol deodorant can` → orange Special Drop-Off route.
6. Tick a couple of checklist steps to show the interactive progress.
7. Show **Recent scans** and the navbar **Items scanned / CO₂ saved** counters persisting after reload.
8. (Optional) Remove the API key and reload to demonstrate the honest **Demo Fallback Mode** banner.

---

## Security notes

- `VITE_*` variables are embedded in the client bundle. Use a hackathon/demo key with tight quotas.
- A key saved in **AI Settings** stays in that browser's `localStorage` and is sent only to Google's
  Gemini API — never to any server of ours. Use **Remove** in AI Settings to delete it.
- For a public production deployment, proxy Gemini through a serverless function and keep the key
  server-side (then remove the in-app key field).
- Photos are only sent to Gemini when you press Analyze; they are never uploaded anywhere else.
  History thumbnails stay in this browser's `localStorage` and can be cleared with one click.

---

## Disclaimer

EcoLens gives general guidance based on common municipal rules. Recycling facilities vary by city —
when in doubt, check your local council's waste guide. Never burn, puncture or dismantle hazardous
items.
```

## START-HERE.txt

**Role:** Plain-language quick guide (Hinglish).  
**Size:** 149 lines

```text
============================================================
 ECOLENS AI - START HERE  (simple guide / aasan guide)
============================================================

SABSE AASAN TAREEKA (PERMANENT LINK):
   Ye link kisi bhi phone/laptop par kholo:

       https://ecolens-ai-1.netlify.app

   YAHI link permanent bhi hai aur install bhi — alag install link nahi hai.
   Laptop band ho to bhi link chalta rahega. Install karne ke liye:
       Android : browser menu (3 dots) -> "Install app"
       iPhone  : Safari -> Share -> "Add to Home Screen"
       Laptop  : address bar me install icon

   Install hone ke baad app ka naam "EcoLens AI 1" dikhega
   (purane EcoLens se alag pehchaan ke liye).


GITHUB SE READY-TO-RUN APP DOWNLOAD KARNA HO:
   Repo:  https://github.com/rishiisharma1100-cpu/hackverse-bhopal-ecolens-ai-1
   ZIP:   https://github.com/rishiisharma1100-cpu/hackverse-bhopal-ecolens-ai-1/releases/latest

   ZIP ke andar:
     - dist-offline\EcoLens-AI.html -> double-click, turant offline app
     - dist\                        -> ready website build
     - src\                         -> poora source code

   Note: GitHub ke "Code -> Download ZIP" me sirf source hota hai (dist nahi).
   Ready-to-run app ke liye upar wala Release ZIP download karein.

   Release ZIP me API key jaan-boojh kar nahi daali gayi (public repo safe
   rakhne ke liye). Offline app bina key bhi chalta hai (offline engine).
   Live Gemini chahiye to AI Settings -> apni free key paste karein:
   https://aistudio.google.com/apikey


REAL GEMINI AI:
   LIVE LINK par Gemini 3.5 Flash Lite ki key pehle se built-in hai:
       https://ecolens-ai-1.netlify.app
   Wahan kuch karne ki zaroorat nahi - seedha scan karo, real AI chalega.
   Agar apni alag key use karni ho: AI Settings -> apni key paste karo.
   Wahi key usi browser me rehti hai (kabhi server par save nahi hoti).
   Downloaded/offline package me live AI ke liye apni key daalni hogi.


APP CHALANE KE 3 TAREEKE
-----------------------

A) SIRF APNE LAPTOP PAR CHALANA
   1. "START-ECOLENS.cmd" par double-click karo.
   2. Black window khulegi - 10 se 20 second wait karo.
   3. Browser khud khul jayega: http://127.0.0.1:5199
   4. Black window ko band mat karo. Band karne par app ruk jayegi.

B) DUSRE PHONE / LAPTOP PAR BHEJNA (PERMANENT LINK)
   Upar wala link https://ecolens-ai-1.netlify.app hi use karo.
   Ye hamesha chalta hai - laptop on/off hone se koi farak nahi.

   AGAR NAYA BUILD TEST KARNA HO (temporary link):
   1. "SHARE-ONLINE.cmd" par double-click karo.
   2. 15 se 20 second wait karo (internet chahiye).
   3. Ek PEEELA link aayega, jaise:
         https://something.trycloudflare.com
      Woh link apne aap clipboard me copy ho jata hai.
   4. Us link ko WhatsApp / email par kisi ko bhej do.

   ZAROORI BAAT:
   Temporary tunnel link tab tak hi chalta hai jab tak SHARE-ONLINE
   wali black window khuli hai. Permanent link ke liye upar wala
   Netlify link use karo.

C) BINA INTERNET KE FILE BHEJNI HO
   "dist-offline" folder me "EcoLens-AI.html" file hai.
   Sirf wahi 1 file WhatsApp/email par bhej do.
   Double-click karne par kisi bhi browser me khul jayegi - offline chalegi.
   (Home screen par install nahi hoti, lekin app poora kaam karta hai.)


SCAN KAISE KARE (3 STEP)
------------------------
   1. Photo upload karo, ya camera se photo lo, ya item ka naam likho.
   2. Scan button dabao.
   3. Result me milega:
        - Kaunsa bin (rang ke saath) - Recycle / Compost / Trash / E-Waste / Drop-off
        - 3-4 steps me kya karna hai (tick karte jao)
        - Common mistake (log kahan galti karte hain)
        - Upcycle idea (kya naya bana sakte ho)
        - CO2 saved (kitna carbon bacha)


LIVE GEMINI MODE
----------------
   Sabse aasan: App -> AI Settings (gear icon / "Connect Gemini") ->
   apni free key paste karo -> Save. Bas, turant live ho jayega.
   Key yahan se lo: https://aistudio.google.com/apikey

   (Developer option) Build-time key chahiye to .env me likho:
        VITE_GEMINI_API_KEY=apni_key_yahan
   Phir dobara build karo: npm run build

   Key ke bina app "Demo Fallback Mode" me chalti hai - saare features
   chalte hain, bas answers demo analyzer se aate hain.


PROBLEM HO TO (TROUBLESHOOTING)
-------------------------------
   * "Node.js not found"
       -> https://nodejs.org se LTS install karo, phir double-click karo.

   * Phone par site nahi khulti
       -> Laptop aur phone SAME Wi-Fi par hone chahiye.
       -> Windows Firewall me Node.js ko "Private networks" allow karo.

   * Share link nahi bana / "public link not running"
       -> Internet check karo. VPN / antivirus firewall band karke try karo.
       -> SHARE-ONLINE.cmd dobara chalao.

   * Live Gemini kaam nahi kar raha
       -> App -> AI Settings kholo, key dobara paste karke Save karo.
       -> Key https://aistudio.google.com/apikey se free milti hai.
       -> "Live Gemini" badge dikhna chahiye. Demo Mode matlab key nahi hai.

   * Purana version dikh raha hai
       -> Browser me Ctrl + Shift + R (hard refresh) dabao.

   * Camera nahi chal raha
       -> Camera sirf HTTPS link par chalta hai. SHARE-ONLINE.cmd se bana
          link use karo (http:// wale LAN link par camera block hota hai).

   * Black window galti se band ho gayi
       -> Koi baat nahi, START-ECOLENS.cmd ya SHARE-ONLINE.cmd dobara chalao.


FOLDER ME KYA HAI
-----------------
   START-ECOLENS.cmd     -> laptop par app chalao (offline install)
   SHARE-ONLINE.cmd      -> temporary HTTPS link (naya build test karne ke liye)
   https://ecolens-ai-1.netlify.app -> PERMANENT public link (hamesha chalta hai)
   START-HERE.txt        -> yahi simple guide
   README.md             -> detailed technical documentation
   dist\                 -> ready app (release ZIP me included)
   dist-offline\         -> 1-file offline app (release ZIP me included)
   src\                  -> source code
   public\               -> icons, manifest, service worker
   tools\cloudflared.exe -> sirf Desktop developer package me (release ZIP me nahi)

App: React + Vite + TypeScript + Tailwind CSS 4 + Gemini 3.5 Flash Lite
```

## INSTALL-LINK.txt

**Role:** Permanent + install link and install steps.  
**Size:** 20 lines

```text
﻿EcoLens AI 1 - permanent + install link
=======================================

https://ecolens-ai-1.netlify.app

Android (Chrome): menu (three dots) -> Install app
iPhone (Safari): Share -> Add to Home Screen
Laptop (Chrome/Edge): install icon in the address bar

Real Gemini 3.5 Flash Lite is built in on this live link. It works even when this computer is off.
Portable offline demo: dist-offline\EcoLens-AI.html (double-click)

The public release ZIP is built without an API key so the repository stays safe. The offline copy
works out of the box with the offline engine; for live Gemini, open AI Settings and paste your own
free key from https://aistudio.google.com/apikey (stored only in that browser).

GitHub repo:      https://github.com/rishiisharma1100-cpu/hackverse-bhopal-ecolens-ai-1
Ready-to-run ZIP: https://github.com/rishiisharma1100-cpu/hackverse-bhopal-ecolens-ai-1/releases/latest
(GitHub "Code -> Download ZIP" = source only. Release ZIP = source + dist + offline HTML.)
```

