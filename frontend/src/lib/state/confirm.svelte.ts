/** Boite de confirmation globale : `if (await confirm({...})) ...` */
export interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  danger?: boolean
}

interface ConfirmRequest extends ConfirmOptions {
  resolve: (ok: boolean) => void
}

class ConfirmState {
  current = $state<ConfirmRequest | null>(null)

  ask(opts: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => (this.current = { ...opts, resolve }))
  }

  answer(ok: boolean) {
    this.current?.resolve(ok)
    this.current = null
  }
}

export const confirmDialog = new ConfirmState()
export const confirm = (opts: ConfirmOptions) => confirmDialog.ask(opts)
