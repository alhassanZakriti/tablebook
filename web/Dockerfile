FROM node:24-slim AS deps
WORKDIR /app
# Only the dependency lists, so code edits don't reinstall packages (layer caching).
COPY package.json package-lock.json ./
RUN npm ci

# Development: Next.js dev server with hot reload.
FROM deps AS dev
# node (a user built into the image) owns the code so Next.js can write .next
# and `docker compose watch` can update files.
RUN chown node:node /app
COPY --chown=node:node . .
USER node
CMD ["npm", "run", "dev"]

FROM deps AS build
COPY . .
RUN npm run build

# Production: the last stage, so a plain `docker build` produces this one.
# It holds the built server only: no source code, dev dependencies or npm cache.
FROM node:24-slim AS prod
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
