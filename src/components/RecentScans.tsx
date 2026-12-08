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
