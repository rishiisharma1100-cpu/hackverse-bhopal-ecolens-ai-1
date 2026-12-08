# EcoLens AI 1 — VS Code me kaise chalayein

> **Yahi folder VS Code me kholo:**
> `C:\Users\rishi sharma\Desktop\EcoLens AI 1`
>
> Isme sirf EcoLens ka code hai (Documents\Default Project me tumhare dusre kaam bhi pade hain,
> isliye chalane ke liye ye clean folder best hai). Dono folder ek jaise hain, code same hai.

---

## 1. Folder kholo

VS Code → **File → Open Folder…** → `EcoLens AI 1` chuno.

Pehli baar VS Code "recommended extensions" poochhega → **Install** dabao
(Tailwind CSS IntelliSense sabse useful hai).

---

## 2. Sabse aasan tarika — F5 dabao

1. Left sidebar me **Run and Debug** icon (▶️ with bug) kholo.
2. Dropdown me **EcoLens: Chrome (starts server)** chuno.
3. **F5** dabao (ya green ▶️).

Ye khud:
- dev server start karega (`http://localhost:5199`)
- Chrome khol kar app dikhayega
- code me breakpoint laga sakte ho

**Edge** chahiye to **EcoLens: Edge (starts server)** chuno.
Server pehle se chal raha ho to **"server already running"** wala config use karo.

---

## 3. Dusra tarika — Keyboard shortcut

`Ctrl + Shift + B` → **dev: serve** (agar poocha jaye).
Phir browser me kholo: **http://localhost:5199**

Band karna ho to terminal me `Ctrl + C`.

---

## 4. Teesra tarika — Terminal (manual)

VS Code me `` Ctrl + ` `` dabao (terminal khulega). Usme likho:

```powershell
npm run dev
```

Phir kholo: **http://localhost:5199**

> Terminal me `npm` na mile to: `Ctrl + Shift + P` → **Developer: Reload Window**.
> Workspace settings ne Node ka path already set kar diya hai, reload ke baad `npm` chal jayega.

---

## 5. Tasks (Ctrl + Shift + P → "Tasks: Run Task")

| Task | Kya karta hai |
| --- | --- |
| **dev: serve** | Dev server + hot reload (localhost:5199) |
| **build: production** | Type-check + final build → `dist/` |
| **build: offline single file** | Build + portable `dist-offline/EcoLens-AI.html` |
| **preview: production build** | Built `dist/` ko localhost:5199 par serve karta hai |
| **typecheck only** | Sirf TypeScript check (bundle nahi) |

---

## 6. Live site update karna (jab code badlo)

```powershell
npm run build
npx netlify deploy --prod --dir dist --site f12528a6-b51f-43e4-898f-3bc7f027146a
```

Ya seedha: **Tasks → build: production**, phir terminal me upar wala netlify command.

> `netlify` CLI agar na mile: `npm i -g netlify-cli`
> (project me pehle se deploy ho chuka hai, site ID upar wali hai.)

---

## 7. Folder me kya kya hai

```
EcoLens AI 1/
├─ .vscode/                 ← VS Code run/debug settings (ye guide ke saath aaya)
│  ├─ launch.json           F5 configs (Chrome/Edge)
│  ├─ tasks.json            dev / build / preview tasks
│  ├─ settings.json         Node PATH + editor settings
│  └─ extensions.json       recommended extensions
├─ src/                     app ka poora source code
├─ public/                  manifest + service worker + icons
├─ dist/                    final build (jo live hai)
├─ dist-offline/            portable single HTML demo
├─ node_modules/            dependencies (install ho chuki hain)
├─ index.html               HTML entry
├─ package.json             scripts + dependencies
├─ vite.config.ts           build config
├─ EcoLens-AI-1-COMPLETE-CODE.md   saara code ek page me
└─ INSTALL-LINK.txt         public link + install steps
```

---

## 8. Common problems

**`npm : command not found` / `npm.ps1 cannot be loaded`**
→ Window reload karo (`Ctrl+Shift+P` → Developer: Reload Window).
→ Ya PowerShell me: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (ek baar).

**Port 5199 already in use**
→ Purana terminal band karo (`Ctrl+C`), ya:
`npm run dev -- --port 5200`

**Blank page**
→ URL `http://localhost:5199` (https nahi), aur terminal me server "ready" dikhna chahiye.

**Camera/photo kaam nahi kar raha**
→ `localhost` par camera allowed hota hai. Sirf tab problem aayegi jab `file://` se kholo.

**PWA install button nahi dikh raha**
→ Install sirf HTTPS par kaam karta hai → live link use karo:
**https://ecolens-ai-1.netlify.app**

---

## 9. Shortcuts cheat-sheet

| Kaam | Shortcut |
| --- | --- |
| App run (Chrome) | `F5` |
| Tasks list | `Ctrl+Shift+P` → Tasks: Run Task |
| Terminal | `` Ctrl+` `` |
| Build | Tasks → build: production |
| File search | `Ctrl+P` |
| Project search | `Ctrl+Shift+F` |
| Markdown preview (guide/code page) | `Ctrl+Shift+V` |

---

**Public link (permanent + install):** https://ecolens-ai-1.netlify.app
