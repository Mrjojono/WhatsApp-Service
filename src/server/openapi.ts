/** Documentation OpenAPI generee depuis les schemas zod, servie sur /api-docs. */
import swagger from "@fastify/swagger"
import swaggerUi from "@fastify/swagger-ui"
import fp from "fastify-plugin"
import { jsonSchemaTransform } from "fastify-type-provider-zod"

export const openApi = fp(
  async (app) => {
    await app.register(swagger, {
      openapi: {
        info: {
          title: "WhatsApp Service API",
          version: "2.0.0",
          description: "Pont API multi-tenant pour WhatsApp. Authentification : en-tete X-API-Key.",
        },
        components: {
          securitySchemes: {
            apiKey: { type: "apiKey", in: "header", name: "X-API-Key" },
          },
        },
        security: [{ apiKey: [] }],
      },
      transform: jsonSchemaTransform,
    })
    await app.register(swaggerUi, { routePrefix: "/api-docs" })
  },
  { name: "openApi" },
)
