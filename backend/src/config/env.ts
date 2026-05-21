import dotenv from "dotenv";

dotenv.config();

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

export const env = {
  port: Number(process.env.PORT || 4000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  uploadDir: process.env.UPLOAD_DIR || "uploads",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  meterModelMockEnabled: process.env.METER_MODEL_MOCK_ENABLED === "true",
  meterModelPath: process.env.METER_MODEL_PATH,
  meterReadingMaxDigits: Number(process.env.METER_READING_MAX_DIGITS || 8),
};
