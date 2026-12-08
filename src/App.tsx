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
