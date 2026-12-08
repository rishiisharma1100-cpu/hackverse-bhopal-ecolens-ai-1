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
