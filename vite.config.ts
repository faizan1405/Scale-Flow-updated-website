import { defineConfig, type LovableViteTanstackOptions } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "react-vendor",
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: "tanstack-vendor",
                test: /node_modules[\\/]@tanstack[\\/]/,
                priority: 15,
              },
              {
                name: "radix-vendor",
                test: /node_modules[\\/]@radix-ui[\\/]/,
                priority: 10,
              },
            ],
          },
        },
      },
    },
  },
  nitro: {
    preset: process.env["NITRO_PRESET"] || (process.env["VERCEL"] ? "vercel" : "node-server"),
    compressPublicAssets: true,
    routeRules: {
      "/**": {
        headers: {
          "x-content-type-options": "nosniff",
          "x-frame-options": "SAMEORIGIN",
          "referrer-policy": "strict-origin-when-cross-origin",
          "permissions-policy": "camera=(), microphone=(), geolocation=()",
          "strict-transport-security": "max-age=31536000; includeSubDomains",
        },
      },
      "/assets/**": { headers: { "cache-control": "public, max-age=31536000, immutable" } },
      "/fonts/**": { headers: { "cache-control": "public, max-age=31536000, immutable" } },
      "/__l5e/**": { headers: { "cache-control": "public, max-age=31536000, immutable" } },
      "/brand/**": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/videos/**": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/favicon*": { headers: { "cache-control": "public, max-age=604800" } },
      "/apple-touch-icon.png": { headers: { "cache-control": "public, max-age=604800" } },
    },
  } as NonNullable<LovableViteTanstackOptions["nitro"]>,
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: {
      entry: "server",
      build: {
        inlineCss: true,
      },
    },
  },
});
