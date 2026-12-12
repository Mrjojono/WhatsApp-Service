/** Identite de l'appelant, attachee a chaque requete /api/*. */
export interface AuthContext {
  tenantId: string
  isAdmin: boolean
  apiKeyId: string | null
}

declare module "fastify" {
  interface FastifyRequest {
    auth: AuthContext
  }
}
