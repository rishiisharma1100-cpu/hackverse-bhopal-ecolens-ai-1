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
