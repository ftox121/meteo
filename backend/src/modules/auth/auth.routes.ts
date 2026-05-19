import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { login, register } from "./auth.controller";

export const authRoutes = Router();

authRoutes.post("/register", asyncHandler(register));
authRoutes.post("/login", asyncHandler(login));
