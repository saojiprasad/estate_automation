import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { appointmentsRouter } from "./routes/appointments.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { followUpsRouter } from "./routes/followups.routes.js";
import { leadsRouter } from "./routes/leads.routes.js";
import { webhooksRouter } from "./routes/webhooks.routes.js";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true
  })
);
app.use(
  rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: env.RATE_LIMIT_MAX_REQUESTS
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "real-estate-automation-backend"
  });
});

app.use("/api/auth", authRouter);
app.use("/api/leads", requireAuth, leadsRouter);
app.use("/api/appointments", requireAuth, appointmentsRouter);
app.use("/api/follow-ups", requireAuth, followUpsRouter);
app.use("/webhooks", webhooksRouter);

app.use(notFound);
app.use(errorHandler);

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled rejection", { reason });
});

