# ── Stage 1: Build ────────────────────────────────────────
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies only (layer cache)
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy source
COPY . .

# ── Stage 2: Production ───────────────────────────────────
FROM node:20-alpine AS production

# Security: run as non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

COPY --from=base --chown=appuser:appgroup /app .

# Create upload dir with correct ownership
RUN mkdir -p uploads/avatars && chown -R appuser:appgroup uploads

USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/ping || exit 1

CMD ["node", "server.js"]
