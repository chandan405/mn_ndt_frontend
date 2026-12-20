FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
RUN addgroup -S nodejs && adduser -S angular -G nodejs
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
USER angular
EXPOSE 4000
CMD ["node", "dist/malla-ndt-web/server/server.mjs"]
