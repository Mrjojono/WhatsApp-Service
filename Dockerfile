# syntax=docker/dockerfile:1

# ─── Dashboard (SvelteKit statique) ─────────────────────────────
FROM node:26-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ─── Backend (TypeScript -> dist) ───────────────────────────────
FROM node:26-alpine AS backend
WORKDIR /app
COPY package*.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci --ignore-scripts && npx prisma generate
COPY tsconfig*.json ./
COPY src ./src
RUN npx tsc -p tsconfig.build.json && npm prune --omit=dev --ignore-scripts

# ─── Image finale ───────────────────────────────────────────────
FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0 \
    MEDIA_DIR=/data/media \
    FRONTEND_DIR=/app/public
COPY --from=backend /app/node_modules ./node_modules
COPY --from=backend /app/dist ./dist
COPY --from=backend /app/package.json /app/prisma.config.ts ./
COPY --from=backend /app/prisma ./prisma
COPY --from=frontend /app/frontend/build ./public
RUN mkdir -p /data/media && chown -R node:node /data
USER node
VOLUME ["/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
# Applique les migrations puis demarre
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
