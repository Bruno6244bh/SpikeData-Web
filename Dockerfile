# syntax=docker/dockerfile:1

ARG APP_DIR=spikeArena

FROM node:22-alpine AS builder
ARG APP_DIR
WORKDIR /app

COPY package.json package-lock.json* ./
COPY spikeArena/package.json ./spikeArena/
COPY spikeData/package.json ./spikeData/
RUN npm ci

COPY ${APP_DIR} ./${APP_DIR}
RUN npm --workspace=${APP_DIR} run build

FROM nginx:1.27-alpine AS runner
ARG APP_DIR
RUN mkdir -p /var/cache/nginx/spikedata && chown -R nginx:nginx /var/cache/nginx/spikedata

COPY ${APP_DIR}/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/${APP_DIR}/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
