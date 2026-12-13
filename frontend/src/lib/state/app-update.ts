/**
 * Mise a jour de l'application apres un nouveau deploiement.
 *
 * GitHub Pages laisse le navigateur garder les pages HTML 10 minutes (cache-control: max-age=600) :
 * apres un deploiement, la page affichee peut etre l'ancienne version, chargee depuis le cache.
 * Au demarrage, on compare donc la version chargee a celle publiee (_app/version.json, lu sans cache)
 * et on recharge une fois si elle est depassee. En cours d'utilisation, SvelteKit verifie
 * regulierement (version.pollInterval) et fait un chargement complet a la navigation suivante.
 */
import { updated } from "$app/state"

const RELOAD_FLAG = "ws_reloaded_for_update"

export async function reloadIfOutdated() {
  const outdated = await updated.check().catch(() => false)
  if (!outdated) {
    sessionStorage.removeItem(RELOAD_FLAG)
    return
  }
  // Un seul essai : si le cache sert encore l'ancienne page, on ne boucle pas
  if (sessionStorage.getItem(RELOAD_FLAG)) return
  sessionStorage.setItem(RELOAD_FLAG, "1")
  location.reload()
}
