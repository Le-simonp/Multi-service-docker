# Custom base image shared by web (build stage) and api
FROM node:20-alpine
RUN apk add --no-cache tini
WORKDIR /app
RUN chown node:node /app
ENTRYPOINT ["/sbin/tini", "--"]
