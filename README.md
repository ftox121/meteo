# Meter Photo OCR MVP

MVP системы для передачи показаний счётчиков через фото.

## Стек

- Mobile: React Native + Expo
- Backend: Node.js + Express + TypeScript
- DB: PostgreSQL
- ORM: Prisma
- Auth: JWT
- Photo storage: local filesystem by default
- OCR: Google Vision API on backend

## Структура проекта

```text
meter-photo-ocr-mvp/
  backend/
  frontend/
  docker-compose.yml
  README.md
```

## Быстрый запуск через Docker

```bash
cp backend/.env.example backend/.env

docker compose up --build
```

После запуска будут доступны:

```text
Backend API: http://localhost:4000
Expo/Metro:  http://localhost:8081
```

Важно: frontend в Docker добавлен для удобства, но для Expo Go на физическом телефоне часто проще запускать frontend локально через `npm run start`. Docker может показать QR-код с адресом контейнера, который телефон не увидит. В таком случае запустите frontend локально или задайте `REACT_NATIVE_PACKAGER_HOSTNAME` равным LAN IP вашего компьютера.

Healthcheck:

```bash
curl http://localhost:4000/health
```

## Миграции Prisma

При первом запуске контейнер backend выполнит:

```bash
npx prisma migrate deploy
```

Для локальной разработки без Docker:

```bash
cd backend
npm install
cp .env.example .env
npx prisma migrate dev
npm run dev
```

## Google Vision OCR

Для реального OCR нужно создать Google Cloud service account и скачать JSON credentials.

В `backend/.env` укажите:

```env
GOOGLE_APPLICATION_CREDENTIALS=/app/google-credentials.json
```

Если запускаете через Docker, положите файл в `backend/google-credentials.json` и раскомментируйте volume в `docker-compose.yml`.

Для локальной разработки можно включить mock OCR:

```env
OCR_MOCK_ENABLED=true
```

Тогда backend будет возвращать тестовое значение `12345` без Google Vision.

## Запуск frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run start
```

В `frontend/.env`:

```env
EXPO_PUBLIC_API_URL=http://localhost:4000/api
```

Если запускаете на физическом телефоне, замените `localhost` на IP вашего компьютера в локальной сети, например:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:4000/api
```

## Основные API endpoints

### Auth

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/users/me
PATCH /api/users/me
DELETE /api/users/me
```

### Meters

```http
GET    /api/meters
POST   /api/meters
GET    /api/meters/:id
PATCH  /api/meters/:id
DELETE /api/meters/:id
```

### Readings

```http
GET  /api/meters/:meterId/readings
POST /api/meters/:meterId/readings/photo
POST /api/readings/:readingId/confirm
```

## Базовый сценарий

1. Зарегистрироваться или войти.
2. Добавить счётчик: тип, адрес, номер.
3. Открыть счётчик.
4. Сделать фото.
5. Backend сохранит фото и выполнит OCR.
6. Приложение покажет распознанное значение.
7. Пользователь исправит значение при необходимости.
8. Показание сохранится в БД.
9. История показаний будет доступна на экране счётчика.

## Production improvements после MVP

- S3-compatible storage вместо local filesystem.
- Refresh tokens.
- Rate limiting.
- Email/phone verification.
- Более строгая проверка показаний по предыдущему значению.
- Crop/segmentation области с цифрами перед OCR.
- Очередь для OCR задач.
- Admin panel.
- Audit log.
- OpenAPI schema.


## Если Prisma падает в Docker с OpenSSL/libssl

Проект использует `node:20-bookworm-slim` и устанавливает `openssl` в `backend/Dockerfile`:

```dockerfile
RUN apt-get update   && apt-get install -y --no-install-recommends openssl ca-certificates   && rm -rf /var/lib/apt/lists/*
```

Если вы ранее собирали старый образ на `node:20-alpine`, пересоберите без кеша:

```bash
docker compose down -v
docker compose build --no-cache
docker compose up
```

## Запуск только backend + postgres без frontend

```bash
docker compose up postgres backend --build
```

## Запуск frontend через Docker

```bash
docker compose up frontend --build
```

Если используете Expo Go на телефоне и QR-код не открывается, лучше так:

```bash
cd frontend
npm install
npm run start
```

А в `frontend/.env` укажите API URL через IP компьютера:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.25:4000/api
```
