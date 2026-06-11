import { LeadStatus } from "@prisma/client";
import { z } from "zod";

export const createLeadSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
  project: z.string().optional(),
  projectInterest: z.string().optional(),
  project_interest: z.string().optional(),
  budget: z.string().optional(),
  source: z.string().optional()
});

export const listLeadsQuerySchema = z.object({
  status: z.nativeEnum(LeadStatus).optional(),
  date: z.string().optional(),
  agent: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
});

export const updateLeadStatusSchema = z.object({
  status: z.nativeEnum(LeadStatus)
});

