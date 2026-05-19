import cors from "cors";
import express from "express";
import helmet from "helmet";
import path from "path";
import { env } from "./config/env";
import { errorMiddleware } from "./middleware/error.middleware";
import { authRoutes } from "./modules/auth/auth.routes";
import { metersRoutes } from "./modules/meters/meters.routes";
import { readingsRoutes } from "./modules/readings/readings.routes";
import { usersRoutes } from "./modules/users/users.routes";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin === "*" ? true : env.corsOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/uploads", express.static(path.resolve(env.uploadDir)));

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/meters", metersRoutes);
app.use("/api", readingsRoutes);

app.use(errorMiddleware);
