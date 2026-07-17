FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache dumb-init
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

FROM base AS production
COPY src ./src
RUN mkdir -p logs
EXPOSE 5000
ENV NODE_ENV=production
USER node
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "src/server.js"]
