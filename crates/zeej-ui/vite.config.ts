import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Library build: what MCPGhost / AgentHound / CorpusRoot import.
// Output: dist/zeej-ui.es.js (+ dist/style.css) and dist/types/*.d.ts (via tsc).
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: "src/index.ts",
      name: "ZeejUi",
      formats: ["es"],
      fileName: () => "zeej-ui.es.js",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: { globals: { react: "React", "react-dom": "ReactDOM" } },
    },
    outDir: "dist",
    emptyOutDir: true,
  },
});
