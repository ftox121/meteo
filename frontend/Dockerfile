FROM node:20-bookworm-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8081

ENV EXPO_NO_TELEMETRY=1
ENV BROWSER=none

# Run Expo in web mode — works reliably in Docker without native tooling.
CMD ["npx", "expo", "start", "--web", "--port", "8081", "--host", "lan"]
