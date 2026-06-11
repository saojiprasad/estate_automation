import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Flame, PhoneCall, Users } from "lucide-react";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { fetchLeadStats, fetchLeads } from "../services/api";
import type { Lead, LeadStats } from "../types";

const statusOrder = ["NEW", "CONTACTED", "QUALIFIED", "SITE_VISIT_BOOKED", "VISITED", "COLD", "LOST"];

export function DashboardPage({ onOpenLead }: { onOpenLead: (id: string) => void }) {
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetchLeadStats(), fetchLeads({ limit: 5 })])
      .then(([statsResult, leadsResult]) => {
        setStats(statsResult);
        setRecentLeads(leadsResult.items);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load dashboard"));
  }, []);

  const maxStatus = useMemo(() => {
    if (!stats) return 1;
    return Math.max(...Object.values(stats.byStatus), 1);
  }, [stats]);

  return (
    <section className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Dashboard</h1>
        </div>
      </header>

      {error ? <div className="notice error-text">{error}</div> : null}

      <div className="stats-grid">
        <StatCard label="Total Leads" value={stats?.total ?? "..."} icon={<Users size={21} />} />
        <StatCard label="New Leads" value={stats?.byStatus.NEW ?? 0} icon={<Flame size={21} />} />
        <StatCard label="Booked Visits" value={stats?.byStatus.SITE_VISIT_BOOKED ?? 0} icon={<CalendarCheck size={21} />} />
        <StatCard label="Upcoming Visits" value={stats?.upcomingVisits ?? 0} icon={<PhoneCall size={21} />} />
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2>Leads By Status</h2>
          </div>
          <div className="bar-list">
            {statusOrder.map((status) => {
              const value = stats?.byStatus[status] ?? 0;
              const width = `${Math.max((value / maxStatus) * 100, value ? 10 : 0)}%`;

              return (
                <div className="bar-row" key={status}>
                  <span>{status.replaceAll("_", " ")}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width }} />
                  </div>
                  <strong>{value}</strong>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>Recent Leads</h2>
          </div>
          <div className="compact-list">
            {recentLeads.map((lead) => (
              <button key={lead.id} className="lead-row-button" onClick={() => onOpenLead(lead.id)}>
                <span>
                  <strong>{lead.name}</strong>
                  <small>{lead.projectInterest}</small>
                </span>
                <StatusBadge status={lead.status} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

