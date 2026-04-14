FROM node:20-slim

WORKDIR /app

COPY server/package*.json ./
RUN npm install --omit=dev --legacy-peer-deps --ignore-scripts

COPY server/ ./

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["node", "server.js"]