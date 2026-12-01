# ============================================================
# AutoDash Backend - Dockerfile
# node:20-slim + corporate CA bundle for proxy environments
# ============================================================
FROM node:20-slim AS base
# Install openssl (required by Prisma) and add corporate CA bundle
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# ---- Development ----
FROM base AS development
# Inject corporate CA certificates
COPY certs/ca-bundle.pem /usr/local/share/ca-certificates/corporate-ca.crt
RUN update-ca-certificates
# Point Node.js to the bundle
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt
ENV PRISMA_SKIP_POSTINSTALL_GENERATE=true
COPY package.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD ["sh", "-c", "npx prisma generate && npm run start:dev"]

# ---- Builder ----
FROM base AS builder
COPY certs/ca-bundle.pem /usr/local/share/ca-certificates/corporate-ca.crt
RUN update-ca-certificates
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt
ENV PRISMA_SKIP_POSTINSTALL_GENERATE=true
COPY package.json ./
RUN npm install
COPY . .
RUN npx prisma generate && npm run build

# ---- Production ----
FROM base AS production
ENV NODE_ENV=production
COPY package.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY prisma ./prisma
EXPOSE 3001
USER node
CMD ["node", "dist/main"]
