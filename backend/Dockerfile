FROM node:20-bookworm-slim AS base

WORKDIR /app

# Prisma needs OpenSSL/libssl in the runtime image. Alpine images can break here
# because Prisma engines are platform-specific and depend on OpenSSL availability.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

EXPOSE 4000

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
