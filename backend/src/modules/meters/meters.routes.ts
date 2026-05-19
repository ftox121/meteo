import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { authMiddleware } from "../../middleware/auth.middleware";
import {
  createMeter,
  deleteMeter,
  getMeter,
  listMeters,
  updateMeter
} from "./meters.controller";

export const metersRoutes = Router();

metersRoutes.use(authMiddleware);
metersRoutes.get("/", asyncHandler(listMeters));
metersRoutes.post("/", asyncHandler(createMeter));
metersRoutes.get("/:id", asyncHandler(getMeter));
metersRoutes.patch("/:id", asyncHandler(updateMeter));
metersRoutes.delete("/:id", asyncHandler(deleteMeter));
