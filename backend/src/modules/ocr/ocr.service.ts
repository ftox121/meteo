import fs from "fs";
import path from "path";
import os from "os";
import sharp from "sharp";
import { createWorker, PSM, Worker } from "tesseract.js";
import { env } from "../../config/env";

let workerPromise: Promise<Worker> | null = null;

async function getWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker("eng");
      await worker.setParameters({
        tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
        tessedit_char_whitelist: "0123456789.,",
      });
      return worker;
    })();
  }
  return workerPromise;
}

async function preprocessImage(inputPath: string): Promise<string> {
  const tmpPath = path.join(os.tmpdir(), `ocr-${Date.now()}-${path.basename(inputPath)}.png`);

  await sharp(inputPath)
    .rotate()
    .resize({ width: 2000, withoutEnlargement: false })
    .greyscale()
    .normalize()
    .linear(1.2, -10)
    .sharpen({ sigma: 1.2 })
    .toFormat("png")
    .toFile(tmpPath);

  return tmpPath;
}

export function extractMeterValue(text: string): string | null {
  const candidates = text
    .replace(/[Oo]/g, "0")
    .replace(/[Il|]/g, "1")
    .replace(/[^\d.,\s]/g, " ")
    .split(/\s+/)
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => value.replace(",", "."))
    .map((value) => value.replace(/^\.+|\.+$/g, ""))
    .filter((value) => /^\d+(\.\d+)?$/.test(value))
    .filter((value) => !/^0+(\.0+)?$/.test(value));

  if (candidates.length === 0) return null;

  // Real meter readings are typically 4-8 digits. Anything longer is usually
  // a serial number, article code or URL fragment. Prefer the sweet spot.
  const digitsOnly = (v: string) => v.replace(".", "").length;
  const inRange = candidates.filter((v) => {
    const n = digitsOnly(v);
    return n >= 4 && n <= 8;
  });

  if (inRange.length > 0) {
    // Inside the sweet spot prefer the longest (more digits = more confidence
    // it's the actual reading), and if equal — the one closer to the start.
    return inRange.sort((a, b) => digitsOnly(b) - digitsOnly(a))[0];
  }

  // Fallback: 3-digit numbers are okay too.
  const medium = candidates.filter((v) => digitsOnly(v) === 3);
  if (medium.length > 0) return medium[0];

  // Last resort: very long sequences (serial-like). Return shortest of those —
  // less likely to be a URL/article number.
  const long = candidates.filter((v) => digitsOnly(v) >= 9);
  if (long.length > 0) return long.sort((a, b) => digitsOnly(a) - digitsOnly(b))[0];

  return null;
}

async function recognizeWithGemini(imagePath: string): Promise<{ rawText: string; recognizedValue: string | null } | null> {
  if (!env.geminiApiKey) return null;

  let compressedPath: string | null = null;

  try {
    // Compress before sending to keep latency low.
    compressedPath = path.join(os.tmpdir(), `gemini-${Date.now()}.jpg`);
    await sharp(imagePath)
      .rotate()
      .resize({ width: 1280, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(compressedPath);

    const imageB64 = fs.readFileSync(compressedPath).toString("base64");

    const prompt =
      "На фото счётчик (электричества, газа или воды). Верни ТОЛЬКО число — текущее показание, " +
      "которое отображается на индикаторе/табло. Без единиц измерения, без пояснений. " +
      "Если есть целая и дробная часть — раздели точкой. Если показания разглядеть невозможно — верни строку NONE.";

    const body = {
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: "image/jpeg", data: imageB64 } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 32,
      },
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      }
    ).finally(() => clearTimeout(timeout));

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.warn(`[Gemini] HTTP ${response.status}: ${errText.slice(0, 200)}`);
      return null;
    }

    const json = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    console.log(`[Gemini] response=${JSON.stringify(rawText)}`);

    if (!rawText || rawText.toUpperCase().includes("NONE")) {
      return { rawText, recognizedValue: null };
    }

    // Gemini may return things like "12345 кВтч" or "1234.5 m³" if it ignored the prompt.
    // Extract just the number.
    const match = rawText.replace(",", ".").match(/\d+(\.\d+)?/);
    const recognizedValue = match ? match[0] : null;

    return { rawText, recognizedValue };
  } catch (error) {
    console.warn("[Gemini] request failed:", error);
    return null;
  } finally {
    if (compressedPath && fs.existsSync(compressedPath)) {
      try {
        fs.unlinkSync(compressedPath);
      } catch {
        // ignore cleanup failures
      }
    }
  }
}

async function recognizeWithOcrSpace(imagePath: string): Promise<{ rawText: string; recognizedValue: string | null } | null> {
  if (!env.ocrSpaceApiKey) return null;

  let compressedPath: string | null = null;

  try {
    // OCR.space free tier limits files to 1 MB. Compress aggressively.
    compressedPath = path.join(os.tmpdir(), `ocr-space-${Date.now()}.jpg`);
    await sharp(imagePath)
      .rotate()
      .resize({ width: 1280, withoutEnlargement: true })
      .jpeg({ quality: 75 })
      .toFile(compressedPath);

    const buffer = fs.readFileSync(compressedPath);

    const formData = new FormData();
    formData.append("file", new Blob([buffer], { type: "image/jpeg" }), "meter.jpg");
    formData.append("apikey", env.ocrSpaceApiKey);
    formData.append("OCREngine", "2"); // Engine 2 is best for digit-heavy images
    formData.append("scale", "true");
    formData.append("isTable", "false");
    formData.append("language", "eng");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    const response = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      body: formData,
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    if (!response.ok) {
      console.warn(`[OCR.space] HTTP ${response.status}`);
      return null;
    }

    const json = (await response.json()) as {
      IsErroredOnProcessing?: boolean;
      ErrorMessage?: string | string[];
      ParsedResults?: Array<{ ParsedText?: string }>;
    };

    if (json.IsErroredOnProcessing) {
      const message = Array.isArray(json.ErrorMessage)
        ? json.ErrorMessage.join("; ")
        : json.ErrorMessage || "unknown error";
      console.warn(`[OCR.space] error: ${message}`);
      return null;
    }

    const rawText = json.ParsedResults?.[0]?.ParsedText || "";
    const recognizedValue = extractMeterValue(rawText);

    console.log(`[OCR.space] value=${recognizedValue} text=${JSON.stringify(rawText)}`);
    return { rawText, recognizedValue };
  } catch (error) {
    console.warn("[OCR.space] request failed:", error);
    return null;
  } finally {
    if (compressedPath && fs.existsSync(compressedPath)) {
      try {
        fs.unlinkSync(compressedPath);
      } catch {
        // ignore cleanup failures
      }
    }
  }
}

async function recognizeWithTesseract(imagePath: string): Promise<{ rawText: string; recognizedValue: string | null }> {
  const worker = await getWorker();
  let processedPath: string | null = null;

  try {
    processedPath = await preprocessImage(imagePath);
    const { data } = await worker.recognize(processedPath);
    const rawText = data.text || "";
    const recognizedValue = extractMeterValue(rawText);

    console.log(
      `[Tesseract] confidence=${data.confidence?.toFixed(1)} value=${recognizedValue} text=${JSON.stringify(rawText)}`
    );

    return { rawText, recognizedValue };
  } finally {
    if (processedPath && fs.existsSync(processedPath)) {
      try {
        fs.unlinkSync(processedPath);
      } catch {
        // ignore cleanup failures
      }
    }
  }
}

export async function recognizeMeterValue(imagePath: string) {
  if (!fs.existsSync(imagePath)) {
    throw new Error("Image file not found");
  }

  if (env.ocrMockEnabled) {
    const rawText = "MOCK OCR: 12345";
    return { rawText, recognizedValue: extractMeterValue(rawText) };
  }

  // Try Gemini first — vision model understands the photo and returns just
  // the meter reading, ignoring serial numbers, URLs and other digits.
  const geminiResult = await recognizeWithGemini(imagePath);
  if (geminiResult && geminiResult.recognizedValue) {
    return geminiResult;
  }

  // Fallback to OCR.space — generic OCR with smart digit filtering.
  const ocrSpaceResult = await recognizeWithOcrSpace(imagePath);
  if (ocrSpaceResult) {
    return ocrSpaceResult;
  }

  // Last resort: local Tesseract.
  return recognizeWithTesseract(imagePath);
}
