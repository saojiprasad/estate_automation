import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DashboardPage } from "./DashboardPage";
import { fetchLeadStats, fetchLeads } from "../services/api";

vi.mock("../services/api", () => ({
  fetchLeadStats: vi.fn(),
  fetchLeads: vi.fn()
}));

describe("DashboardPage", () => {
  it("renders lead metrics", async () => {
    vi.mocked(fetchLeadStats).mockResolvedValue({
      total: 12,
      upcomingVisits: 3,
      byStatus: {
        NEW: 4,
        SITE_VISIT_BOOKED: 3
      }
    });
    vi.mocked(fetchLeads).mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 5
    });

    render(<DashboardPage onOpenLead={vi.fn()} />);

    await waitFor(() => expect(screen.getByText("12")).toBeInTheDocument());
    expect(screen.getByText("Booked Visits")).toBeInTheDocument();
  });
});

