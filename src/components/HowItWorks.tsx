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
