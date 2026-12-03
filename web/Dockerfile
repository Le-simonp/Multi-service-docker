# syntax=docker/dockerfile:1
# Stage 1: build static assets (Node + dev deps never reach the final image)
FROM myapp/node-base:1.0 AS build
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm install
COPY . .
RUN npm run build

# Stage 2: tiny runtime image that only serves static files
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
