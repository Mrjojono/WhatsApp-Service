import adapter from "@sveltejs/adapter-static"
import { sveltePreprocess } from "svelte-preprocess"

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // svelte-preprocess : TypeScript + PostCSS (Tailwind @apply) et styles dans des fichiers separes :
  //   <style lang="postcss" src="./Composant.css"></style>
  preprocess: sveltePreprocess({ postcss: true, typescript: true }),
  kit: {
    // Build statique servi par le backend (meme origine que l'API)
    adapter: adapter({ fallback: "404.html", pages: "build", assets: "build" }),
    alias: {
      $components: "src/lib/components",
      $styles: "src/styles",
    },
  },
}

export default config
