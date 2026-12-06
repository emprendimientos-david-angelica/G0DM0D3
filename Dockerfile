FROM node:20-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY api-server.js telegram-bot.js ./
COPY public/ ./public/
EXPOSE 3001
CMD ["node", "api-server.js"]
