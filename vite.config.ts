import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Allow phone/LAN access and HTTPS share tunnels (Cloudflare quick tunnels, etc.).
  server: { host: true, allowedHosts: true },
  preview: { host: true, allowedHosts: true },
});
