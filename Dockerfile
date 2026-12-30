FROM node:22-bookworm-slim
WORKDIR /srv
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY packages/shared/package.json packages/shared/
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY --chown=node:node apps/backend/src apps/backend/src
COPY --chown=node:node packages/shared packages/shared
ENV NODE_ENV=production
USER node
CMD ["node","--import","tsx","apps/backend/src/server.ts"]
