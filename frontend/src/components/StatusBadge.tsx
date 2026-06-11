import type { LeadStatus } from "../types";

const labels: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  SITE_VISIT_BOOKED: "Booked",
  VISITED: "Visited",
  COLD: "Cold",
  LOST: "Lost"
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`status status-${status.toLowerCase()}`}>{labels[status]}</span>;
}

