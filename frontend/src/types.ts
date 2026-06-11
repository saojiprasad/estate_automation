export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "SITE_VISIT_BOOKED"
  | "VISITED"
  | "COLD"
  | "LOST";

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  telegramChatId?: string | null;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  projectInterest: string;
  budget?: string | null;
  source: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
  assignedAgent?: Agent | null;
  appointments?: Appointment[];
  conversations?: Conversation[];
  followUps?: FollowUp[];
  _count?: {
    conversations: number;
    followUps: number;
  };
}

export interface Conversation {
  id: string;
  sender: "CUSTOMER" | "BOT" | "AGENT";
  message: string;
  timestamp: string;
}

export interface Appointment {
  id: string;
  leadId: string;
  lead?: Lead;
  visitDate: string;
  visitTime: string;
  slotLabel: string;
  calendarEventId?: string | null;
  status: "PROPOSED" | "BOOKED" | "RESCHEDULED" | "CANCELLED" | "COMPLETED";
}

export interface FollowUp {
  id: string;
  scheduledAt: string;
  message: string;
  sent: boolean;
}

export interface LeadStats {
  total: number;
  upcomingVisits: number;
  byStatus: Record<string, number>;
}

export interface VisitSlot {
  label: string;
  day: string;
  time: string;
  date: string;
}

