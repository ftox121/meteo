import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function signAccessToken(payload: { userId: string }) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: "7d"
  });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.jwtSecret) as { userId: string };
}
