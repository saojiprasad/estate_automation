import { Router } from "express";
import {
  addConversationController,
  createLeadController,
  getLeadController,
  leadStatsController,
  listLeadsController,
  updateLeadStatusController
} from "../controllers/leads.controller.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import { createLeadSchema, listLeadsQuerySchema, updateLeadStatusSchema } from "../schemas/lead.schema.js";
import { asyncHandler } from "../utils/async-handler.js";

export const leadsRouter = Router();

leadsRouter.get("/", validateQuery(listLeadsQuerySchema), asyncHandler(listLeadsController));
leadsRouter.get("/stats/summary", asyncHandler(leadStatsController));
leadsRouter.post("/", validateBody(createLeadSchema), asyncHandler(createLeadController));
leadsRouter.get("/:id", asyncHandler(getLeadController));
leadsRouter.patch("/:id/status", validateBody(updateLeadStatusSchema), asyncHandler(updateLeadStatusController));
leadsRouter.post("/:id/conversations", asyncHandler(addConversationController));

