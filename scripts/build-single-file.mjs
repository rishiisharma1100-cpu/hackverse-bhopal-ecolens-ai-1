import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const distDir = path.resolve("dist");
const outDir = path.resolve("dist-offline");
const outFile = path.join(outDir, "EcoLens-AI.html");

async function replaceAsync(input, regex, replacer) {
  const jobs = [];
  input.replace(regex, (...args) => {
    jobs.push(Promise.resolve(replacer(...args)));
    return "";
  });
  const results = await Promise.all(jobs);
  let index = 0;
  return input.replace(regex, () => results[index++]);
}

function readDist(url) {
  const relative = url.replace(/^\//, "").split("?")[0];
  return path.join(distDir, relative);
}

if (!existsSync(path.join(distDir, "index.html"))) {
  console.error("dist/index.html not found. Run `npm run build` first.");
  process.exit(1);
}

let html = await readFile(path.join(distDir, "index.html"), "utf8");

html = await replaceAsync(
  html,
  /<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
  async (match, href) => {
    const file = readDist(href);
    if (!existsSync(file)) return match;
    const css = await readFile(file, "utf8");
    return `<style>${css}</style>`;
  },
);

html = await replaceAsync(
  html,
  /<script[^>]+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
  async (match, src) => {
    const file = readDist(src);
    if (!existsSync(file)) return match;
    const js = await readFile(file, "utf8");
    return `<script type="module">${js.replace(/<\/script>/gi, "<\\/script>")}</script>`;
  },
);

html = html.replace(/\s*<link[^>]+rel="manifest"[^>]*>/g, "");
html = html.replace(/\s*<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]*>/g, "");

const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23059669'/%3E%3Cpath d='M46 18c0 14-9 24-24 24-2 0-4-.4-6-1 1-15 10-23 24-23h6z' fill='%23ecfdf5'/%3E%3Cpath d='M20 46c5-9 11-15 20-20' stroke='%23059669' stroke-width='3' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";
html = html.replace("</head>", `    <link rel="icon" href="${favicon}" />\n  </head>`);

await mkdir(outDir, { recursive: true });
await writeFile(outFile, html, "utf8");

console.log(
  `Portable single-file build written to ${outFile} (${Math.round(html.length / 1024)} KB).`,
);
console.log("Share this one HTML file — it opens in any modern browser with a double-click.");
