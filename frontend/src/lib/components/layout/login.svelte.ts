/** Logique de l'ecran de connexion par cle API. */
import { goto } from "$app/navigation"
import { base } from "$app/paths"
import { auth } from "$lib/state"

export class LoginForm {
  key = $state("")
  error = $state("")

  get canSubmit() {
    return !!this.key.trim() && !auth.checking
  }

  async submit(currentPath: string) {
    this.error = ""
    try {
      await auth.login(this.key.trim())
      this.key = ""
      if (currentPath === "/") goto(`${base}/dashboard`)
    } catch (err) {
      this.error = (err as Error).message
    }
  }
}
