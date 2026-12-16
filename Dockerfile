FROM node:22-bookworm
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g pnpm@12.18.0 && pnpm install --frozen-lockfile
COPY . .
RUN DATABASE_URL=postgresql://build:build@localhost/build \
    BETTER_AUTH_URL=http://127.0.0.1:31370 NEXT_PUBLIC_APP_URL=http://127.0.0.1:31370 \
    BETTER_AUTH_SECRET=only-for-compiling-the-local-build RESEND_API_KEY=disabled \
    node node_modules/next/dist/bin/next build && chown -R node:node .next
ENV NODE_ENV=production
USER node
CMD ["node", "docker/start.mjs"]
