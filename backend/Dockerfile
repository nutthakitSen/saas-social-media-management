FROM oven/bun:1.3 AS deps
WORKDIR /app
COPY package.json bun.lock* prisma.config.ts ./
COPY prisma ./prisma
RUN bun install --frozen-lockfile

FROM oven/bun:1.3 AS runner
WORKDIR /app
COPY . .
COPY --from=deps /app/node_modules ./node_modules
RUN bunx prisma generate
USER bun
ENV NODE_ENV=production
EXPOSE 3000
CMD ["bun", "src/server.ts"]
