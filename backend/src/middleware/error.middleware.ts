import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { prisma } from "../lib/prisma";

export async function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Validation error",
      errors: err.flatten()
    });
  }

  const error = err instanceof Error ? err : new Error("Unknown error");

  try {
    await prisma.errorLog.create({
      data: {
        message: error.message,
        stack: error.stack,
        context: {
          method: req.method,
          url: req.originalUrl
        }
      }
    });
  } catch {
    // Do not block response if logging fails.
  }

  return res.status(500).json({
    message: "Internal server error"
  });
}
