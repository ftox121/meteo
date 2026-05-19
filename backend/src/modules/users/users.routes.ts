import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { authMiddleware } from "../../middleware/auth.middleware";
import { deleteMe, getMe, updateMe } from "./users.controller";

export const usersRoutes = Router();

usersRoutes.use(authMiddleware);
usersRoutes.get("/me", asyncHandler(getMe));
usersRoutes.patch("/me", asyncHandler(updateMe));
usersRoutes.delete("/me", asyncHandler(deleteMe));
