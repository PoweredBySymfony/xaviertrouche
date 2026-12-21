import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { fileURLToPath } from "node:url";
import { componentTagger } from "lovable-tagger";
import { blogAdmin } from "./scripts/blog-admin.mjs";
import { blogSource } from "./scripts/blog-source.mjs";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // Cache de Vite déplaçable (admin en ligne : dans releases/.cache, toujours accessible en écriture
  // au service) ; par défaut node_modules/.vite.
  cacheDir: process.env.VITE_CACHE_DIR || undefined,
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), blogSource(), blogAdmin(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      // import.meta.url plutôt que __dirname : valable aussi avec configLoader « runner » (module ES).
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
}));
