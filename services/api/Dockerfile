FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY packages/country-packs/package*.json ./packages/country-packs/
COPY services/api/package*.json ./services/api/
RUN npm install

COPY packages/country-packs ./packages/country-packs
COPY services/api ./services/api
RUN npm run build --workspace=services/api

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/services/api/dist ./services/api/dist
COPY --from=builder /app/services/api/package.json ./services/api/package.json
COPY --from=builder /app/packages/country-packs ./packages/country-packs

EXPOSE 4000
CMD ["node", "services/api/dist/services/api/src/index.js"]
