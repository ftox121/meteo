import { Response } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { AuthRequest } from "../../middleware/auth.middleware";
import { recognizeMeterValue } from "../meter-model/meter-model.service";

export async function listReadings(req: AuthRequest, res: Response) {
  const { meterId } = req.params;

  const meter = await prisma.meter.findFirst({
    where: {
      id: meterId,
      userId: req.user!.id
    }
  });

  if (!meter) {
    return res.status(404).json({ message: "Meter not found" });
  }

  const readings = await prisma.reading.findMany({
    where: {
      meterId,
      userId: req.user!.id
    },
    orderBy: {
      takenAt: "desc"
    }
  });

  return res.json(readings);
}

export async function uploadReadingPhoto(req: AuthRequest, res: Response) {
  const { meterId } = req.params;

  if (!req.file) {
    return res.status(400).json({ message: "Photo is required" });
  }

  const meter = await prisma.meter.findFirst({
    where: {
      id: meterId,
      userId: req.user!.id
    }
  });

  if (!meter) {
    return res.status(404).json({ message: "Meter not found" });
  }

  const photoPath = req.file.path;
  const { rawModelOutput, recognizedValue } = await recognizeMeterValue(photoPath);

  const reading = await prisma.reading.create({
    data: {
      userId: req.user!.id,
      meterId,
      photoPath,
      rawOcrText: rawModelOutput,
      recognizedValue,
      finalValue: recognizedValue
    }
  });

  return res.status(201).json({
    readingId: reading.id,
    recognizedValue: reading.recognizedValue,
    rawOcrText: reading.rawOcrText,
    photoPath: reading.photoPath
  });
}

const confirmSchema = z.object({
  finalValue: z.string().min(1)
});

export async function confirmReading(req: AuthRequest, res: Response) {
  const data = confirmSchema.parse(req.body);

  const existing = await prisma.reading.findFirst({
    where: {
      id: req.params.readingId,
      userId: req.user!.id
    }
  });

  if (!existing) {
    return res.status(404).json({ message: "Reading not found" });
  }

  const reading = await prisma.reading.update({
    where: { id: existing.id },
    data: {
      finalValue: data.finalValue,
      correctedManually: data.finalValue !== existing.recognizedValue
    }
  });

  return res.json(reading);
}
