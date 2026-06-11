import { FormEvent, useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { StatusBadge } from "../components/StatusBadge";
import { createLead, fetchLead, fetchLeads, fetchSlots, updateLeadStatus, bookAppointment } from "../services/api";
import type { Lead, LeadStatus, VisitSlot } from "../types";

const statuses: Array<LeadStatus | ""> = ["", "NEW", "CONTACTED", "QUALIFIED", "SITE_VISIT_BOOKED", "VISITED", "COLD", "LOST"];

export function LeadsPage({
  selectedLeadId,
  onSelectLead
}: {
  selectedLeadId?: string | null;
  onSelectLead: (id: string) => void;
}) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [slots, setSlots] = useState<VisitSlot[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<LeadStatus | "">("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    projectInterest: "",
    budget: ""
  });

  async function loadLeads() {
    const result = await fetchLeads({ search, status, limit: 50 });
    setLeads(result.items);
  }

  useEffect(() => {
    loadLeads().catch((err) => setError(err instanceof Error ? err.message : "Unable to load leads"));
    fetchSlots().then((result) => setSlots(result.slots)).catch(() => setSlots([]));
  }, []);

  useEffect(() => {
    if (!selectedLeadId) return;
    fetchLead(selectedLeadId)
      .then((result) => setSelectedLead(result.lead))
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load lead"));
  }, [selectedLeadId]);

  async function handleSearch(event: FormEvent) {
    event.preventDefault();
    setError("");
    await loadLeads();
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError("");

    try {
      const result = await createLead(form);
      setForm({ name: "", phone: "", projectInterest: "", budget: "" });
      await loadLeads();
      onSelectLead(result.lead.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create lead");
    }
  }

  async function changeStatus(nextStatus: LeadStatus) {
    if (!selectedLead) return;
    const result = await updateLeadStatus(selectedLead.id, nextStatus);
    setSelectedLead(result.lead);
    await loadLeads();
  }

  async function handleBook(slotLabel: string) {
    if (!selectedLead) return;
    await bookAppointment(selectedLead.id, slotLabel);
    const refreshed = await fetchLead(selectedLead.id);
    setSelectedLead(refreshed.lead);
    await loadLeads();
  }

  return (
    <section className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Pipeline</p>
          <h1>Leads</h1>
        </div>
      </header>

      {error ? <div className="notice error-text">{error}</div> : null}

      <section className="toolbar">
        <form className="search-form" onSubmit={handleSearch}>
          <Search size={18} />
          <input placeholder="Search name, phone, project" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select value={status} onChange={(event) => setStatus(event.target.value as LeadStatus | "")}>
            {statuses.map((item) => (
              <option key={item || "ALL"} value={item}>
                {item ? item.replaceAll("_", " ") : "All statuses"}
              </option>
            ))}
          </select>
          <button className="secondary-button">Apply</button>
        </form>
      </section>

      <div className="leads-layout">
        <section className="panel">
          <div className="panel-heading">
            <h2>Lead List</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Project</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} onClick={() => onSelectLead(lead.id)} className={selectedLeadId === lead.id ? "selected-row" : ""}>
                    <td>{lead.name}</td>
                    <td>{lead.phone}</td>
                    <td>{lead.projectInterest}</td>
                    <td>
                      <StatusBadge status={lead.status} />
                    </td>
                    <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="detail-column">
          <section className="panel">
            <div className="panel-heading">
              <h2>New Lead</h2>
            </div>
            <form className="stack-form" onSubmit={handleCreate}>
              <input required placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              <input required placeholder="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
              <input
                required
                placeholder="Project"
                value={form.projectInterest}
                onChange={(event) => setForm({ ...form, projectInterest: event.target.value })}
              />
              <input placeholder="Budget" value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })} />
              <button className="primary-button">
                <Plus size={17} />
                Create
              </button>
            </form>
          </section>

          <LeadDetailPanel lead={selectedLead} slots={slots} onStatusChange={changeStatus} onBook={handleBook} />
        </aside>
      </div>
    </section>
  );
}

function LeadDetailPanel({
  lead,
  slots,
  onStatusChange,
  onBook
}: {
  lead: Lead | null;
  slots: VisitSlot[];
  onStatusChange: (status: LeadStatus) => Promise<void>;
  onBook: (slotLabel: string) => Promise<void>;
}) {
  if (!lead) {
    return (
      <section className="panel empty-state">
        <h2>Lead Details</h2>
        <p>Select a lead to view conversations, appointments, and follow-ups.</p>
      </section>
    );
  }

  return (
    <section className="panel detail-panel">
      <div className="panel-heading">
        <h2>{lead.name}</h2>
        <StatusBadge status={lead.status} />
      </div>

      <dl className="info-list">
        <div>
          <dt>Phone</dt>
          <dd>{lead.phone}</dd>
        </div>
        <div>
          <dt>Project</dt>
          <dd>{lead.projectInterest}</dd>
        </div>
        <div>
          <dt>Budget</dt>
          <dd>{lead.budget || "Not provided"}</dd>
        </div>
        <div>
          <dt>Agent</dt>
          <dd>{lead.assignedAgent?.name || "Unassigned"}</dd>
        </div>
      </dl>

      <label>
        Status
        <select value={lead.status} onChange={(event) => onStatusChange(event.target.value as LeadStatus)}>
          {statuses.filter(Boolean).map((item) => (
            <option key={item} value={item}>
              {item.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>

      <div className="slot-actions">
        {slots.map((slot) => (
          <button key={slot.label} className="secondary-button" onClick={() => onBook(slot.label)}>
            {slot.label}
          </button>
        ))}
      </div>

      <h3>Conversation</h3>
      <div className="timeline">
        {(lead.conversations ?? []).map((conversation) => (
          <div key={conversation.id} className="timeline-item">
            <strong>{conversation.sender}</strong>
            <p>{conversation.message}</p>
            <small>{new Date(conversation.timestamp).toLocaleString()}</small>
          </div>
        ))}
      </div>

      <h3>Follow-Ups</h3>
      <div className="timeline">
        {(lead.followUps ?? []).map((followUp) => (
          <div key={followUp.id} className="timeline-item">
            <strong>{followUp.sent ? "Sent" : "Scheduled"}</strong>
            <p>{followUp.message}</p>
            <small>{new Date(followUp.scheduledAt).toLocaleString()}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

