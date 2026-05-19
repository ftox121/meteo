import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { comparePassword, hashPassword } from "../../lib/password";
import { signAccessToken } from "../../lib/jwt";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1).optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);

  const existing = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash: await hashPassword(data.password),
      fullName: data.fullName
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      createdAt: true
    }
  });

  const accessToken = signAccessToken({ userId: user.id });

  return res.status(201).json({ accessToken, user });
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { email: data.email }
  });

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const valid = await comparePassword(data.password, user.passwordHash);

  if (!valid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const accessToken = signAccessToken({ userId: user.id });

  return res.json({
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      createdAt: user.createdAt
    }
  });
}
