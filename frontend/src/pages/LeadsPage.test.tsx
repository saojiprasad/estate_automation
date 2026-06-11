import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LeadsPage } from "./LeadsPage";
import { fetchLeads, fetchSlots } from "../services/api";

vi.mock("../services/api", () => ({
  createLead: vi.fn(),
  fetchLead: vi.fn(),
  fetchLeads: vi.fn(),
  fetchSlots: vi.fn(),
  updateLeadStatus: vi.fn(),
  bookAppointment: vi.fn()
}));

describe("LeadsPage", () => {
  it("renders search and status filters", async () => {
    vi.mocked(fetchLeads).mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      limit: 50
    });
    vi.mocked(fetchSlots).mockResolvedValue({ slots: [] });

    render(<LeadsPage selectedLeadId={null} onSelectLead={vi.fn()} />);

    await waitFor(() => expect(fetchLeads).toHaveBeenCalled());
    expect(screen.getByPlaceholderText(/search name/i)).toBeInTheDocument();
    expect(screen.getByText("All statuses")).toBeInTheDocument();
  });
});

