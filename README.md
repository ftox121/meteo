# Meter Photo Model MVP

MVP системы для передачи показаний счётчиков через фото.

## Стек

- **Frontend**: React Native + Expo
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: JWT
- **Photo storage**: Local filesystem
- **Recognition**: обучаемая модель для фото счётчиков (TensorFlow.js)

## Структура проекта

```
meter-photo-model-mvp/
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

# Опционально - тестовый режим модели без обученного веса
METER_MODEL_MOCK_ENABLED=true

# Путь к обученной модели
METER_MODEL_PATH=models/meter-reading-model
METER_READING_MAX_DIGITS=8
```

### Frontend (.env)

```env
EXPO_PUBLIC_API_URL=http://localhost:4000/api
```

---

## Обучение модели счётчиков

Проект больше не использует внешние OCR-сервисы или Tesseract. Распознавание выполняется обучаемой моделью, которая принимает фото табло счётчика и предсказывает последовательность цифр.

Формат датасета — JSON или JSONL:

```json
[
  { "imagePath": "./dataset/meter-001.jpg", "value": "12345" },
  { "imagePath": "./dataset/meter-002.jpg", "value": "004218" }
]
```

Обучение:

```bash
cd backend
npm run train:meter-model -- --manifest ./dataset/manifest.json --output ./models/meter-reading-model --epochs 25 --batch-size 16
```

После обучения укажите в `.env`:

```env
METER_MODEL_MOCK_ENABLED=false
METER_MODEL_PATH=./models/meter-reading-model
```

Для локального тестирования без обученной модели можно оставить `METER_MODEL_MOCK_ENABLED=true`; backend будет возвращать тестовое значение `12345`.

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
5. Backend сохранит фото и выполнит распознавание обученной моделью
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
- Очередь для задач инференса/дообучения модели
- Admin panel
