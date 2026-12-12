/** Logique de l'ecran de connexion : adresse du serveur + cle API. */
import { goto } from "$app/navigation"
import { base } from "$app/paths"
import { BUILD_API_URL, credentials } from "$lib/api"
import { auth } from "$lib/state"

export class LoginForm {
  key = $state("")
  /** Adresse du backend ; vide = valeur par defaut (build ou meme origine) */
  server = $state(credentials.server || BUILD_API_URL)
  error = $state("")
  /** Champ deplie si une adresse a ete saisie, ou si le dashboard est heberge a part (base path) sans URL de build */
  showServer = $state(!!credentials.server || (base !== "" && !BUILD_API_URL))

  readonly defaultServer = BUILD_API_URL || "même adresse que cette page"

  get canSubmit() {
    return !!this.key.trim() && !auth.checking
  }

  async submit(currentPath: string) {
    this.error = ""
    credentials.server = this.server
    try {
      await auth.login(this.key.trim())
      this.key = ""
      if (currentPath === "/") goto(`${base}/dashboard`)
    } catch (err) {
      this.error = (err as Error).message
    }
  }
}
