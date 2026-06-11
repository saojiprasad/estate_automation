import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { logger } from "../config/logger.js";
import { HttpError } from "../utils/http-error.js";

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error: Error, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      issues: error.issues
    });
  }

  if (error instanceof HttpError) {
    if (error.statusCode >= 500) {
      logger.error(error.message, { stack: error.stack, details: error.details });
    }

    return res.status(error.statusCode).json({
      message: error.message,
      details: error.details
    });
  }

  logger.error(error.message, { stack: error.stack });

  return res.status(500).json({
    message: "Internal server error"
  });
}

