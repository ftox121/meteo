import { Response } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { AuthRequest } from "../../middleware/auth.middleware";

export async function getMe(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return res.json(user);
}

const updateProfileSchema = z.object({
  fullName: z.string().min(1).optional(),
  phone: z.string().min(3).optional()
});

export async function updateMe(req: AuthRequest, res: Response) {
  const data = updateProfileSchema.parse(req.body);

  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      createdAt: true,
      updatedAt: true
    }
  });

  return res.json(user);
}

export async function deleteMe(req: AuthRequest, res: Response) {
  await prisma.user.delete({
    where: { id: req.user!.id }
  });

  return res.status(204).send();
}
