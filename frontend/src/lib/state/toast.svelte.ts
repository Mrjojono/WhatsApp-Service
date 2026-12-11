/** Notifications ephemeres (coin inferieur droit). */
export interface Toast {
  id: number
  message: string
  type: "success" | "error" | "info"
}

let nextId = 0
export const toasts = $state<Toast[]>([])

export function toast(message: string, type: Toast["type"] = "info") {
  const id = ++nextId
  toasts.push({ id, message, type })
  setTimeout(() => dismiss(id), type === "error" ? 6000 : 3500)
}

export function dismiss(id: number) {
  const i = toasts.findIndex((t) => t.id === id)
  if (i >= 0) toasts.splice(i, 1)
}

export const toastError = (e: unknown) => toast((e as Error)?.message ?? String(e), "error")
