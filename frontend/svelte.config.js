import adapter from "@sveltejs/adapter-static"
import { sveltePreprocess } from "svelte-preprocess"

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // svelte-preprocess : TypeScript + PostCSS (Tailwind @apply) et styles dans des fichiers separes :
  //   <style lang="postcss" src="./Composant.css"></style>
  preprocess: sveltePreprocess({ postcss: true, typescript: true }),
  kit: {
    // Build statique. Deux modes :
    //  - servi par le backend (meme origine que l'API) : BASE_PATH vide ;
    //  - GitHub Pages : BASE_PATH="/WhatsApp-Service" et VITE_API_URL = URL du backend.
    adapter: adapter({ fallback: "404.html", pages: "build", assets: "build" }),
    // relative: false -> chemins absolus (/WhatsApp-Service/_app/...) : indispensable pour la page 404.html
    // de GitHub Pages, servie a n'importe quelle profondeur d'URL (/WhatsApp-Service/inbox/xyz...).
    paths: { base: process.env.BASE_PATH ?? "", relative: false },
    // Detecte un nouveau deploiement (toutes les 5 min) : la navigation suivante recharge alors la page.
    version: { pollInterval: 5 * 60_000 },
    alias: {
      $components: "src/lib/components",
      $styles: "src/styles",
    },
  },
}

export default config
