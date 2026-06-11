import { Router } from "express";
import {
  receiveFacebookLead,
  receiveWhatsAppMessage,
  verifyFacebookWebhook,
  verifyWhatsAppWebhook
} from "../controllers/webhooks.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const webhooksRouter = Router();

webhooksRouter.get("/facebook", asyncHandler(verifyFacebookWebhook));
webhooksRouter.post("/facebook", asyncHandler(receiveFacebookLead));
webhooksRouter.get("/whatsapp", asyncHandler(verifyWhatsAppWebhook));
webhooksRouter.post("/whatsapp", asyncHandler(receiveWhatsAppMessage));

