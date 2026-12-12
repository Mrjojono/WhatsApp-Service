/**
 * Transport HTTP : identifiants, en-tetes, enveloppe de reponse.
 *
 * Toutes les reponses /api suivent le meme contrat :
 *   succes  { success: true,  data, meta? }
 *   erreur  { success: false, error: { code, message, requestId, details? } }
 * `request` renvoie `data` ; `requestWithMeta` renvoie aussi `meta` (pagination...).
 */
import { base } from "$app/paths"

const KEY_STORAGE = "ws_api_key"
const TENANT_STORAGE = "ws_acting_tenant"
const SERVER_STORAGE = "ws_api_url"

/** URL du backend fixee au build (GitHub Pages) ; vide = meme origine que le dashboard. */
export const BUILD_API_URL = normalizeUrl(import.meta.env.VITE_API_URL ?? "")

export function normalizeUrl(url: string) {
  return url.trim().replace(/\/+$/, "")
}

/**
 * URL du backend utilisee pour les appels :
 * celle saisie a la connexion (memorisee), sinon celle du build, sinon la meme origine.
 */
export const apiUrl = () => stored(SERVER_STORAGE) || BUILD_API_URL
/** Origine du backend, pour l'affichage (exemples curl, CLI...). */
export const apiOrigin = () => apiUrl() || (typeof location !== "undefined" ? location.origin : "https://votre-serveur")
/**
 * Reference OpenAPI interactive, servie par le backend :
 * - backend connu (saisi a la connexion ou fixe au build) : <backend>/api-docs ;
 * - dashboard servi par le backend lui-meme (pas de base) : /api-docs sur la meme origine ;
 * - sinon (GitHub Pages sans serveur renseigne) : le guide du dashboard, faute d'adresse.
 */
export const apiDocsUrl = () => {
  if (apiUrl()) return `${apiUrl()}/api-docs`
  return base ? `${base}/docs` : "/api-docs"
}

function stored(key: string) {
  return typeof localStorage === "undefined" ? "" : (localStorage.getItem(key) ?? "")
}
function store(key: string, value: string) {
  if (value) localStorage.setItem(key, value)
  else localStorage.removeItem(key)
}

export const credentials = {
  get key() {
    return stored(KEY_STORAGE)
  },
  set key(v: string) {
    store(KEY_STORAGE, v)
  },
  /** Adresse du backend saisie a la connexion (vide = valeur par defaut) */
  get server() {
    return stored(SERVER_STORAGE)
  },
  set server(v: string) {
    store(SERVER_STORAGE, normalizeUrl(v) === BUILD_API_URL ? "" : normalizeUrl(v))
  },
  /** Admin : tenant au nom duquel on agit (en-tete X-Tenant-Id) */
  get actingTenant() {
    return stored(TENANT_STORAGE)
  },
  set actingTenant(v: string) {
    store(TENANT_STORAGE, v)
  },
}

export interface ApiErrorBody {
  code: string
  message: string
  requestId?: string
  details?: Array<{ path?: string; message: string }>
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code = "UNKNOWN",
    public requestId?: string,
    public details?: ApiErrorBody["details"],
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = { "X-API-Key": credentials.key, ...extra }
  if (credentials.actingTenant) h["X-Tenant-Id"] = credentials.actingTenant
  return h
}

export type Query = Record<string, string | number | boolean | undefined | null>

function qs(query?: Query) {
  if (!query) return ""
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v))
  const s = p.toString()
  return s ? `?${s}` : ""
}

/** Construit une ApiError lisible a partir d'une reponse en echec. */
function toError(res: Response, body: any): ApiError {
  const e: ApiErrorBody | undefined = body?.error && typeof body.error === "object" ? body.error : undefined
  if (!e) {
    // Reponse qui n'est pas celle de l'API (page HTML d'un hebergeur statique, proxy...)
    const hint = body === null ? " : vérifiez l'adresse du serveur" : ""
    return new ApiError(`Erreur HTTP ${res.status}${hint}`, res.status)
  }
  const details = e.details?.map((d) => d.message).join(", ")
  return new ApiError(details ? `${e.message} : ${details}` : e.message, res.status, e.code, e.requestId, e.details)
}

async function parse(res: Response) {
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : null
  } catch {
    return null // reponse non JSON (proxy, page d'erreur)
  }
}

export interface WithMeta<T, M = Record<string, any>> {
  data: T
  meta: M
}

export async function requestWithMeta<T, M = Record<string, any>>(
  method: string,
  path: string,
  options: { body?: unknown; query?: Query; headers?: Record<string, string> } = {},
): Promise<WithMeta<T, M>> {
  const { body, query } = options
  let res: Response
  try {
    res = await fetch(`${apiUrl()}${path}${qs(query)}`, {
      method,
      headers: authHeaders({ ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...options.headers }),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError("Serveur injoignable", 0, "NETWORK_ERROR")
  }
  const json = await parse(res)
  if (!res.ok) throw toError(res, json)
  return { data: json?.data as T, meta: (json?.meta ?? {}) as M }
}

export async function request<T>(method: string, path: string, body?: unknown, query?: Query): Promise<T> {
  return (await requestWithMeta<T>(method, path, { body, query })).data
}

export async function upload<T>(path: string, file: File): Promise<T> {
  const form = new FormData()
  form.append("file", file, file.name)
  const res = await fetch(`${apiUrl()}${path}`, { method: "POST", headers: authHeaders(), body: form })
  const json = await parse(res)
  if (!res.ok) throw toError(res, json)
  return json.data as T
}

export const http = {
  get: <T>(p: string, q?: Query) => request<T>("GET", p, undefined, q),
  post: <T>(p: string, b: unknown = {}) => request<T>("POST", p, b),
  patch: <T>(p: string, b: unknown) => request<T>("PATCH", p, b),
  del: <T>(p: string) => request<T>("DELETE", p),
}

export const enc = encodeURIComponent
