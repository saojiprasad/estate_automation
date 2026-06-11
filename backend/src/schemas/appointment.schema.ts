import { AppointmentStatus } from "@prisma/client";
import { z } from "zod";

export const createAppointmentSchema = z.object({
  leadId: z.string().min(1),
  slotLabel: z.string().min(3)
});

export const updateAppointmentSchema = z.object({
  status: z.nativeEnum(AppointmentStatus).optional(),
  slotLabel: z.string().min(3).optional()
});

