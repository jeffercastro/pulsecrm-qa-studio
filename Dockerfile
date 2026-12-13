FROM node:22-slim

WORKDIR /app

# Copy package manifests and install dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy application source and QA modules
COPY app ./app
COPY src ./src
COPY tests/contracts ./tests/contracts
COPY tsconfig.json ./

ENV NODE_ENV=production
ENV CRM_HOST=0.0.0.0
ENV CRM_PORT=4100

EXPOSE 4100

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4100/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "--experimental-strip-types", "--experimental-sqlite", "app/server.ts"]
