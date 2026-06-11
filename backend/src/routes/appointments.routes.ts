import { Router } from "express";
import {
  createAppointmentController,
  listAppointmentsController,
  listSlotsController,
  updateAppointmentController
} from "../controllers/appointments.controller.js";
import { validateBody } from "../middleware/validate.js";
import { createAppointmentSchema, updateAppointmentSchema } from "../schemas/appointment.schema.js";
import { asyncHandler } from "../utils/async-handler.js";

export const appointmentsRouter = Router();

appointmentsRouter.get("/", asyncHandler(listAppointmentsController));
appointmentsRouter.get("/slots", asyncHandler(listSlotsController));
appointmentsRouter.post("/", validateBody(createAppointmentSchema), asyncHandler(createAppointmentController));
appointmentsRouter.patch("/:id", validateBody(updateAppointmentSchema), asyncHandler(updateAppointmentController));

