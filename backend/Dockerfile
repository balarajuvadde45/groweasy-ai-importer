FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY tsconfig.json ./
COPY src ./src
RUN npm install typescript tsx --no-save && npx tsc

EXPOSE 4000

CMD ["node", "dist/index.js"]