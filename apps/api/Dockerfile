# apps/api/Dockerfile — multi-stage. Build context is apps/api (self-contained;
# the API has no cross-workspace imports).

# ---- builder: install prod deps (build tools present for better-sqlite3) ----
FROM node:20-bookworm-slim AS builder
WORKDIR /app
COPY package.json ./
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && npm install --omit=dev \
 && rm -rf /var/lib/apt/lists/*

# ---- runtime: slim, no build tools ----
FROM node:20-bookworm-slim AS runtime
ENV NODE_ENV=production \
    PORT=4000 \
    DB_FILE=/data/accounting.db \
    STORAGE_DIR=/data/storage
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY . .

# Persistent volume for the SQLite DB + uploaded originals.
RUN mkdir -p /data/storage && chown -R node:node /data /app
VOLUME ["/data"]

USER node
EXPOSE 4000

# Node 20 has global fetch — no curl needed in the image.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:'+ (process.env.PORT||4000) +'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/server.js"]
