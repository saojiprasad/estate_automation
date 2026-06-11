import type { Request, Response } from "express";
import type { AppointmentStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { bookVisit } from "../services/booking.service.js";
import { getAvailableVisitSlots } from "../utils/date.js";
import { HttpError } from "../utils/http-error.js";

export async function listSlotsController(_req: Request, res: Response) {
  res.json({ slots: getAvailableVisitSlots() });
}

export async function listAppointmentsController(_req: Request, res: Response) {
  const appointments = await prisma.appointment.findMany({
    include: {
      lead: {
        include: {
          assignedAgent: true
        }
      }
    },
    orderBy: {
      visitDate: "asc"
    }
  });

  res.json({ appointments });
}

export async function createAppointmentController(req: Request, res: Response) {
  const appointment = await bookVisit(req.body.leadId, req.body.slotLabel);
  res.status(201).json({ appointment });
}

export async function updateAppointmentController(req: Request, res: Response) {
  const existing = await prisma.appointment.findUnique({ where: { id: req.params.id } });

  if (!existing) {
    throw new HttpError(404, "Appointment not found");
  }

  const data: { status?: AppointmentStatus; slotLabel?: string } = {};

  if (req.body.status) data.status = req.body.status;
  if (req.body.slotLabel) data.slotLabel = req.body.slotLabel;

  const appointment = await prisma.appointment.update({
    where: { id: req.params.id },
    data
  });

  res.json({ appointment });
}
