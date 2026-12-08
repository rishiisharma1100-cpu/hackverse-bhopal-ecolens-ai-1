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
