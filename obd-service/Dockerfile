# AutoDash OBD Service - Dockerfile
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS development
COPY package.json ./
RUN npm install
COPY . .
EXPOSE 3002
CMD ["npm", "run", "start:dev"]

FROM base AS builder
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

FROM base AS production
ENV NODE_ENV=production
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY --from=builder /app/dist ./dist
EXPOSE 3002
USER node
CMD ["node", "dist/index.js"]
