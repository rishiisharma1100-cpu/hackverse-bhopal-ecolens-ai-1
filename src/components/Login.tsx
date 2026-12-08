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
