# syntax=docker/dockerfile:1

# using alpine base image to avoid `sharp` memory leaks.
# @see https://sharp.pixelplumbing.com/install#linux-memory-allocator

# exact versions, resolved from the `devEngines` ranges in `package.json`.
ARG NODE_VERSION
ARG PNPM_VERSION

# build
FROM node:${NODE_VERSION:?required}-alpine AS build

ARG PNPM_VERSION

# node.js no longer bundles `corepack`.
RUN npm install --global "pnpm@${PNPM_VERSION:?required}"

RUN mkdir /app && chown -R node:node /app
WORKDIR /app

USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# COPY --chown=node:node ./patches ./patches

ENV CI=true

# node.js is provided by the base image.
ENV PNPM_CONFIG_RUNTIME=false

RUN pnpm fetch

COPY --chown=node:node ./ ./

# astro assets cache
COPY --chown=node:node ./node_modules/.astro ./node_modules/.astro

ARG PUBLIC_APP_BASE_PATH
ARG PUBLIC_APP_BASE_URL
ARG PUBLIC_APP_BOTS
ARG PUBLIC_APP_GOOGLE_SITE_VERIFICATION
ARG PUBLIC_APP_IMPRINT_CUSTOM_CONFIG
ARG PUBLIC_APP_IMPRINT_SERVICE_BASE_URL
ARG PUBLIC_APP_MATOMO_BASE_URL
ARG PUBLIC_APP_MATOMO_ID
ARG PUBLIC_APP_SERVICE_ID

# disable validation for runtime environment variables
ENV ENV_VALIDATION=public

RUN pnpm install --frozen-lockfile --prefer-offline

ENV NODE_ENV=production

RUN pnpm run build

# astro assets cache, which ci exports to reuse resized images in the next build.
FROM scratch AS astro-cache

COPY --from=build /app/node_modules/.astro /

# serve
FROM caddy:2-alpine AS serve

ARG PUBLIC_APP_BASE_PATH
ENV PUBLIC_APP_BASE_PATH=$PUBLIC_APP_BASE_PATH

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /usr/share/caddy

EXPOSE 3000
