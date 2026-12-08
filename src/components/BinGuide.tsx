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
