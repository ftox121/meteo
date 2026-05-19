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
  ocrMockEnabled: process.env.OCR_MOCK_ENABLED === "true",
  ocrSpaceApiKey: process.env.OCR_SPACE_API_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY,
};
