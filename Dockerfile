FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN corepack enable && pnpm install --frozen-lockfile --prod

RUN npx playwright install --with-deps chromium

COPY --from=builder /app/dist ./dist
COPY migrations ./migrations
COPY scripts/db-migrate.cjs ./scripts/db-migrate.cjs
COPY docs/sql ./docs/sql
RUN test -f dist/cli/catalog-command.js

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "dist/main.js"]
