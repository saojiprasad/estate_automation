import { Router } from "express";
import { processFollowUpsController } from "../controllers/followups.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const followUpsRouter = Router();

followUpsRouter.post("/process", asyncHandler(processFollowUpsController));

