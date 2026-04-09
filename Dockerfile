FROM node:20-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    dumb-init \
    && rm -rf /var/lib/apt/lists/*

COPY server/package*.json ./
RUN npm install --omit=dev --legacy-peer-deps --ignore-scripts

COPY server/ ./

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

USER node

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
