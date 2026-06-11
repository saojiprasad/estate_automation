import type { LeadStatus, Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../utils/http-error.js";

export interface CreateLeadInput {
  name: string;
  phone: string;
  project?: string;
  projectInterest?: string;
  project_interest?: string;
  budget?: string;
  source?: string;
}

function normalizeProject(input: CreateLeadInput) {
  return input.projectInterest ?? input.project_interest ?? input.project ?? "General Enquiry";
}

export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return phone;
  return phone.trim().startsWith("+") ? `+${digits}` : digits.length === 10 ? `+91${digits}` : `+${digits}`;
}

export async function createLead(input: CreateLeadInput) {
  const agent = await prisma.agent.findFirst({
    where: { active: true },
    orderBy: { createdAt: "asc" }
  });

  return prisma.lead.create({
    data: {
      name: input.name,
      phone: normalizePhone(input.phone),
      projectInterest: normalizeProject(input),
      budget: input.budget,
      source: input.source ?? "MANUAL",
      assignedAgentId: agent?.id,
      lastMessageAt: new Date()
    },
    include: {
      assignedAgent: true
    }
  });
}

export async function listLeads(filters: {
  status?: LeadStatus;
  date?: string;
  agent?: string;
  search?: string;
  page: number;
  limit: number;
}) {
  const where: Prisma.LeadWhereInput = {};

  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.agent) {
    where.assignedAgentId = filters.agent;
  }

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search } },
      { projectInterest: { contains: filters.search, mode: "insensitive" } }
    ];
  }

  if (filters.date) {
    const start = new Date(filters.date);
    const end = new Date(start);
    end.setDate(start.getDate() + 1);

    where.createdAt = {
      gte: start,
      lt: end
    };
  }

  const [items, total] = await prisma.$transaction([
    prisma.lead.findMany({
      where,
      include: {
        assignedAgent: true,
        appointments: {
          orderBy: { visitDate: "desc" },
          take: 1
        },
        _count: {
          select: {
            conversations: true,
            followUps: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit
    }),
    prisma.lead.count({ where })
  ]);

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit
  };
}

export async function getLeadById(id: string) {
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      assignedAgent: true,
      conversations: {
        orderBy: { timestamp: "asc" }
      },
      appointments: {
        orderBy: { visitDate: "desc" }
      },
      followUps: {
        orderBy: { scheduledAt: "asc" }
      }
    }
  });

  if (!lead) {
    throw new HttpError(404, "Lead not found");
  }

  return lead;
}

export async function findLeadByPhone(phone: string) {
  const normalized = normalizePhone(phone);
  const digits = normalized.replace(/\D/g, "");
  const lastTen = digits.slice(-10);

  return prisma.lead.findFirst({
    where: {
      OR: [
        { phone: normalized },
        { phone: { contains: digits } },
        { phone: { contains: lastTen } }
      ]
    },
    include: { assignedAgent: true }
  });
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  await getLeadById(id);

  return prisma.lead.update({
    where: { id },
    data: { status },
    include: { assignedAgent: true }
  });
}

export async function getLeadStats() {
  const [total, grouped, upcomingVisits] = await prisma.$transaction([
    prisma.lead.count(),
    prisma.lead.groupBy({
      by: ["status"],
      _count: {
        _all: true
      }
    }),
    prisma.appointment.count({
      where: {
        status: "BOOKED",
        visitDate: {
          gte: new Date()
        }
      }
    })
  ]);

  return {
    total,
    upcomingVisits,
    byStatus: grouped.reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = item._count._all;
      return acc;
    }, {})
  };
}
