# syntax=docker/dockerfile:1

###############################################################################
# Sondar — production image for the Next.js 16 app.
#
# Three stages: deps (npm ci) -> builder (next build) -> runner (standalone).
# The runner carries no package manager, no source, and no full node_modules —
# only `.next/standalone`, which Next's output-file tracing populates with the
# handful of packages the server actually loads at runtime.
###############################################################################

ARG NODE_VERSION=22-alpine


# --- deps: install node_modules once, cached on the lockfile alone -----------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

# Only the manifests, so this layer survives every source-only change.
COPY package.json package-lock.json ./
RUN npm ci


# --- builder: compile the app ------------------------------------------------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* values are inlined into the client bundle by `next build`, so
# they must be present HERE, at build time — setting them only in
# docker-compose's `environment:` would leave the browser code holding
# undefined. Rebuild the image whenever any of these change.
#
# Nothing secret belongs in this list: everything below is shipped to the
# browser in plain text and is recoverable from the image. The Supabase secret
# key is deliberately absent — it is injected at runtime instead.
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_TRACK_URL
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL \
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY \
    NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY \
    NEXT_PUBLIC_TRACK_URL=$NEXT_PUBLIC_TRACK_URL

ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build


# --- runner: minimal runtime -------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3005 \
    HOSTNAME=0.0.0.0

# Run unprivileged. `node` (uid 1000) already exists in the base image.
USER node

# server.js does not serve `public/` or `.next/static` on its own — they have
# to be laid down beside it (see the Next `output` docs). Ownership is set on
# copy so the unprivileged user can read them.
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

EXPOSE 3005

# No curl/wget in the alpine base, so probe with the bundled node runtime.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3005)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
