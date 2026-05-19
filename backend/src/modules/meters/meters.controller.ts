import { Response } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { AuthRequest } from "../../middleware/auth.middleware";

const meterSchema = z.object({
  type: z.enum(["GAS", "ELECTRICITY", "WATER"]),
  address: z.string().min(3),
  serialNumber: z.string().min(3),
  title: z.string().optional()
});

export async function listMeters(req: AuthRequest, res: Response) {
  const meters = await prisma.meter.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" }
  });

  return res.json(meters);
}

export async function createMeter(req: AuthRequest, res: Response) {
  const data = meterSchema.parse(req.body);

  const meter = await prisma.meter.create({
    data: {
      ...data,
      userId: req.user!.id
    }
  });

  return res.status(201).json(meter);
}

export async function getMeter(req: AuthRequest, res: Response) {
  const meter = await prisma.meter.findFirst({
    where: {
      id: req.params.id,
      userId: req.user!.id
    }
  });

  if (!meter) {
    return res.status(404).json({ message: "Meter not found" });
  }

  return res.json(meter);
}

export async function updateMeter(req: AuthRequest, res: Response) {
  const data = meterSchema.partial().parse(req.body);

  const existing = await prisma.meter.findFirst({
    where: {
      id: req.params.id,
      userId: req.user!.id
    }
  });

  if (!existing) {
    return res.status(404).json({ message: "Meter not found" });
  }

  const meter = await prisma.meter.update({
    where: { id: existing.id },
    data
  });

  return res.json(meter);
}

export async function deleteMeter(req: AuthRequest, res: Response) {
  const existing = await prisma.meter.findFirst({
    where: {
      id: req.params.id,
      userId: req.user!.id
    }
  });

  if (!existing) {
    return res.status(404).json({ message: "Meter not found" });
  }

  await prisma.meter.delete({
    where: { id: existing.id }
  });

  return res.status(204).send();
}
