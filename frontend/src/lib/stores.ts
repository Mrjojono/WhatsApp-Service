import { writable } from "svelte/store"
import { getApiKey } from "./api"

export const apiKey = writable<string>(getApiKey())
export const isAdmin = writable<boolean>(false)
export const toasts = writable<{ id: number; message: string; type: "success" | "error" | "info" }[]>([])

let toastId = 0
export function addToast(message: string, type: "success" | "error" | "info" = "info") {
  const id = ++toastId
  toasts.update((t) => [...t, { id, message, type }])
  setTimeout(() => {
    toasts.update((t) => t.filter((x) => x.id !== id))
  }, 4000)
}
