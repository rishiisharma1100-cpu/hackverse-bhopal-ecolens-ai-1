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
