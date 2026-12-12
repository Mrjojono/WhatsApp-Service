import { sveltekit } from "@sveltejs/kit/vite"
import { defineConfig } from "vite"

// En dev, le dashboard (port 5173) parle au backend (port 3000) via ce proxy.
const backend = process.env.BACKEND_URL ?? "http://localhost:3000"

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    proxy: {
      "/api": backend,
      "/health": backend,
      "/ready": backend,
      "/media": backend,
    },
  },
})
