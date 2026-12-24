# syntax=docker/dockerfile:1

FROM oven/bun:1.5.0-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1.5.0-alpine AS build
WORKDIR /app
ARG VITE_SITE_URL
ARG VITE_CONTACT_EMAIL=
ENV VITE_SITE_URL=${VITE_SITE_URL}
ENV VITE_CONTACT_EMAIL=${VITE_CONTACT_EMAIL}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

FROM oven/bun:1.5.0-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
COPY --from=build /app/.output ./.output
COPY --from=build /app/package.json ./package.json
RUN mkdir -p /app/.cache && chown -R bun:bun /app
USER bun
EXPOSE 3000
CMD ["bun", ".output/server/index.mjs"]
