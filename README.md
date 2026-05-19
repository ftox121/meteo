# Meter Photo OCR MVP

MVP системы для передачи показаний счётчиков через фото.

## Стек

- **Frontend**: React Native + Expo
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: JWT
- **Photo storage**: Local filesystem
- **OCR**: Google Vision API

## Структура проекта

```
meter-photo-ocr-mvp/
├── backend/           # Node.js API
├── frontend/          # React Native + Expo
├── docker-compose.yml # Docker настройки
└── README.md
```

## Требования

- Node.js 20+
- Docker + Docker Compose
- PostgreSQL (для локальной разработки без Docker)

---

## Как запустить

### Вариант 1: Docker (рекомендуется)

```bash
# 1. Копируем пример конфига
cp backend/.env.example backend/.env

# 2. Запускаем все сервисы
docker compose up --build
```

После запуска:
- **Backend API**: http://localhost:4000
- **Frontend (Expo)**: http://localhost:8081

Проверка работоспособности:
```bash
curl http://localhost:4000/health
```

### Вариант 2: Локальная разработка

#### Backend

```bash
cd backend
npm install
cp .env.example .env

# Создаем БД в PostgreSQL (например "meter_ocr")
# Обновляем DATABASE_URL в .env

npx prisma migrate dev
npm run dev
```

Backend будет доступен на http://localhost:4000

#### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run start
```

В `.env` нужно указать адрес API:
```env
EXPO_PUBLIC_API_URL=http://localhost:4000/api
```

**Для физического телефона**: используйте IP компьютера в локальной сети:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:4000/api
```

---

## Конфигурация

### Backend (.env)

```env
# Обязательно
DATABASE_URL=postgresql://user:password@localhost:5432/meter_ocr
JWT_SECRET=your-secret-key

# Опционально - для работы OCR
GOOGLE_APPLICATION_CREDENTIALS=/app/google-credentials.json

# Опционально - тестовый режим OCR (без Google Vision)
OCR_MOCK_ENABLED=true
```

### Frontend (.env)

```env
EXPO_PUBLIC_API_URL=http://localhost:4000/api
```

---

## Google Vision OCR

Для использования реального OCR:

1. Создайте Google Cloud проект и service account
2. Скачайте JSON с credentials
3. Положите файл в `backend/google-credentials.json`
4. Укажите путь в `.env`

Для тестирования без Google Vision:
```env
OCR_MOCK_ENABLED=true
```
Backend будет возвращать тестовое значение `12345`.

---

## API Endpoints

### Auth
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/users/me` - Профиль

### Meters (Счётчики)
- `GET /api/meters` - Список счётчиков
- `POST /api/meters` - Добавить счётчик
- `GET /api/meters/:id` - Детали счётчика
- `PATCH /api/meters/:id` - Обновить
- `DELETE /api/meters/:id` - Удалить

### Readings (Показания)
- `GET /api/meters/:meterId/readings` - История показаний
- `POST /api/meters/:meterId/readings/photo` - Отправить фото
- `POST /api/readings/:readingId/confirm` - Подтвердить показание

---

## Базовый сценарий

1. Зарегистрируйтесь или войдите
2. Добавьте счётчик (тип, адрес, номер)
3. Откройте счётчик в приложении
4. Сделайте фото показаний
5. Backend сохранит фото и выполнит OCR
6. Приложение покажет распознанное значение
7. При необходимости исправьте значение
8. Подтвердите показание

---

## Устранение проблем

### Prisma падает в Docker с OpenSSL

Если возникает ошибка SSL, пересоберите образ:
```bash
docker compose down -v
docker compose build --no-cache
docker compose up
```

### QR-код не открывается на телефоне

Запустите frontend локально, а не в Docker:
```bash
cd frontend
npm run start
```

В `.env` укажите IP компьютера:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.25:4000/api
```

---

## Production (после MVP)

- S3-compatible storage
- Refresh tokens
- Rate limiting
- Email/phone verification
- Очередь для OCR задач
- Admin panel