import adapter from "@sveltejs/adapter-static"
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte"

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    // Build statique servi par le backend (meme origine que l'API)
    adapter: adapter({ fallback: "404.html", pages: "build", assets: "build" }),
  },
}

export default config
