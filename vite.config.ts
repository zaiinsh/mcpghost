import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Tauri dev server (port 1420, strict) + production build into dist/,
// which tauri.conf.json points at as frontendDist.
export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: { port: 1420, strictPort: true },
  build: { outDir: "dist", emptyOutDir: true },
});
