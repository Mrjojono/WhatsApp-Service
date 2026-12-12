import { defineConfig } from "vitest/config"

const TEST_DB = process.env.TEST_DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/whatsapp_test"

export default defineConfig({
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    globalSetup: ["test/global-setup.ts"],
    // Les tests d'integration partagent une base : execution sequentielle
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 60_000,
    env: {
      NODE_ENV: "test",
      DATABASE_URL: TEST_DB,
      REDIS_URL: process.env.TEST_REDIS_URL ?? "redis://127.0.0.1:6379/15",
      ADMIN_KEY: "test-admin-key-0123456789",
      MEDIA_DIR: "./.test-media",
      ALLOW_PRIVATE_URLS: "true",
      SEND_MAX_ATTEMPTS: "3",
      WEBHOOK_MAX_ATTEMPTS: "2",
    },
  },
})
