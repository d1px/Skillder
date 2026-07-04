# Dev-only image: source is bind-mounted by docker-compose, dependencies are
# installed on first boot into named volumes, tsx watch restarts on change.
# The production multi-stage image lands in the DevOps phase.
FROM node:22-alpine

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

WORKDIR /app

CMD ["sh", "-c", "pnpm install --frozen-lockfile && pnpm --filter @skillder/server dev"]
