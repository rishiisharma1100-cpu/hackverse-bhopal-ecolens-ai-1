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
