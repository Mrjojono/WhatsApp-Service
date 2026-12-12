/** Formulaire de creation de session (QR code ou code d'appairage). */
import { api } from "$lib/api"
import type { Session } from "$lib/api/types"
import { toastError } from "$lib/state"

export type LinkMethod = "qr" | "pairing"

export class CreateSessionForm {
  name = $state("")
  method = $state<LinkMethod>("qr")
  pairingPhone = $state("")
  submitting = $state(false)

  get valid() {
    return this.method === "qr" || this.pairingPhone.replace(/\D/g, "").length >= 7
  }

  reset() {
    this.name = ""
    this.pairingPhone = ""
    this.method = "qr"
  }

  async submit(): Promise<Session | null> {
    this.submitting = true
    try {
      const session = await api.sessions.create(this.name.trim() || "WhatsApp", this.method === "pairing" ? this.pairingPhone : undefined)
      this.reset()
      return session
    } catch (e) {
      toastError(e)
      return null
    } finally {
      this.submitting = false
    }
  }
}
