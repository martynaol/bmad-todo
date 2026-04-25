# ---- Build Stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace root files needed for install
COPY package.json yarn.lock ./
COPY shared/package.json shared/
COPY server/package.json server/

# Install all dependencies (including devDependencies for build)
RUN yarn install --frozen-lockfile

# Copy source code
COPY shared/ shared/
COPY server/ server/
COPY tsconfig.json ./

# Build server
RUN yarn workspace server build

# ---- Production Stage ----
FROM node:20-alpine AS production

# Add non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy workspace root files for production install
COPY package.json yarn.lock ./
COPY shared/package.json shared/
COPY server/package.json server/

# Install production dependencies only
RUN yarn install --frozen-lockfile --production && yarn cache clean

# Copy built output and shared source
COPY --from=builder /app/server/dist server/dist
COPY --from=builder /app/shared shared

# Create data directory for SQLite and set ownership
RUN mkdir -p /app/server/data && chown -R appuser:appgroup /app/server/data

ENV NODE_ENV=production
ENV PORT=3001
ENV DB_PATH=/app/server/data/todos.db

EXPOSE 3001

# Switch to non-root user
USER appuser

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

CMD ["node", "server/dist/server/src/index.js"]
