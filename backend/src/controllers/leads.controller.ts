import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import {
  createLead,
  getLeadById,
  getLeadStats,
  listLeads,
  updateLeadStatus
} from "../services/lead.service.js";
import { scheduleInitialFollowUps } from "../services/followup.service.js";
import { sendLeadGreeting } from "../services/whatsapp.service.js";

export async function createLeadController(req: Request, res: Response) {
  const lead = await createLead(req.body);
  await scheduleInitialFollowUps(lead.id);

  const greeting = await sendLeadGreeting({
    phone: lead.phone,
    name: lead.name,
    project: lead.projectInterest
  });

  await prisma.conversation.create({
    data: {
      leadId: lead.id,
      sender: "BOT",
      message: `Initial WhatsApp greeting sent for ${lead.projectInterest}.`,
      metadata: greeting
    }
  });

  res.status(201).json({ lead });
}

export async function listLeadsController(req: Request, res: Response) {
  const result = await listLeads(req.query as never);
  res.json(result);
}

export async function leadStatsController(_req: Request, res: Response) {
  const stats = await getLeadStats();
  res.json(stats);
}

export async function getLeadController(req: Request, res: Response) {
  const lead = await getLeadById(req.params.id);
  res.json({ lead });
}

export async function updateLeadStatusController(req: Request, res: Response) {
  const lead = await updateLeadStatus(req.params.id, req.body.status);
  res.json({ lead });
}

export async function addConversationController(req: Request, res: Response) {
  const lead = await getLeadById(req.params.id);
  const conversation = await prisma.conversation.create({
    data: {
      leadId: lead.id,
      sender: req.body.sender ?? "AGENT",
      message: req.body.message
    }
  });
  res.status(201).json({ conversation });
}

