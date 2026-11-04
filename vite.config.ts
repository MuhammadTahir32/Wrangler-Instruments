import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// https://vite.dev/config/
export default defineConfig(({ mode = "production" } = {}) => {
  const isProduction = mode === "production" || process.env.NODE_ENV === "production";

  return {
    plugins: [
      tailwindcss(),
      react(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 3000,
      host: "localhost",
      hmr: {
        clientPort: 3000,
      },
    },
    build: {
      target: "esnext",
      outDir: "dist/client",
      // SEC-13 (CWE-540): Disable client source maps in production to eliminate source code exposure
      sourcemap: isProduction ? (process.env.SOURCEMAP === "hidden" ? "hidden" : false) : true,
      chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // 1. Heavy third-party libraries isolation
          if (id.includes("node_modules")) {
            if (id.includes("pdf-lib")) {
              return "vendor-pdf";
            }
            if (id.includes("gsap")) {
              return "vendor-gsap";
            }
            if (id.includes("lenis")) {
              return "vendor-lenis";
            }
            if (id.includes("motion")) {
              return "vendor-motion";
            }
            if (id.includes("@supabase")) {
              return "vendor-supabase";
            }
            if (id.includes("@tanstack")) {
              return "vendor-tanstack";
            }
            if (id.includes("dotted-map")) {
              return "vendor-map";
            }
            if (id.includes("zod")) {
              return "vendor-zod";
            }
            if (id.includes("lucide-react")) {
              return "vendor-icons";
            }
            if (
              id.includes("react") ||
              id.includes("react-dom") ||
              id.includes("scheduler")
            ) {
              return "vendor-react";
            }
            return "vendor-misc";
          }

          // 2. Admin feature tree isolation (strictly isolated from public visitors)
          if (
            id.includes("src/features/admin") ||
            id.includes("src/routes/_admin")
          ) {
            return "feature-admin";
          }

          // 3. Catalog & Commerce unified subsystem (clean non-circular DAG)
          if (
            id.includes("src/features/catalog") ||
            id.includes("src/features/basket") ||
            id.includes("src/features/checkout") ||
            id.includes("src/features/quotes")
          ) {
            return "feature-commerce";
          }
        },
      },
    },
  },
  };
});
