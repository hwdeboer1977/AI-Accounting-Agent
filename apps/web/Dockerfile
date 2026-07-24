# apps/web/Dockerfile — Next.js standalone. Build context is apps/web.
#
# NOTE: NEXT_PUBLIC_API_URL is baked in at BUILD time (the browser calls the API
# directly, client-side), so it must be the PUBLIC URL the phone/browser can reach
# — e.g. https://your-domain or http://<vm-ip>:4000 — not an internal service name.

# ---- deps (includes devDeps: tailwind/postcss are needed to build) ----
FROM node:20-bookworm-slim AS deps
WORKDIR /app
COPY package.json ./
RUN npm install

# ---- build ----
FROM node:20-bookworm-slim AS build
WORKDIR /app
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- runtime: tiny standalone server ----
FROM node:20-bookworm-slim AS runtime
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
