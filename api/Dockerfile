# syntax=docker/dockerfile:1
FROM myapp/node-base:1.0 AS deps
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm install --omit=dev

FROM myapp/node-base:1.0
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/index.js"]
