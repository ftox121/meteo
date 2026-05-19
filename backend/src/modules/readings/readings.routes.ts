import { Router } from "express";
import { asyncHandler } from "../../lib/async-handler";
import { authMiddleware } from "../../middleware/auth.middleware";
import { uploadPhoto } from "../../middleware/upload.middleware";
import {
  confirmReading,
  listReadings,
  uploadReadingPhoto
} from "./readings.controller";

export const readingsRoutes = Router();

readingsRoutes.use(authMiddleware);
readingsRoutes.get("/meters/:meterId/readings", asyncHandler(listReadings));
readingsRoutes.post(
  "/meters/:meterId/readings/photo",
  uploadPhoto.single("photo"),
  asyncHandler(uploadReadingPhoto)
);
readingsRoutes.post("/readings/:readingId/confirm", asyncHandler(confirmReading));
