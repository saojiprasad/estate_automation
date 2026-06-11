import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { fetchAppointments } from "../services/api";
import type { Appointment } from "../types";

export function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAppointments()
      .then((result) => setAppointments(result.appointments))
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load appointments"));
  }, []);

  return (
    <section className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Site Visits</p>
          <h1>Calendar</h1>
        </div>
      </header>

      {error ? <div className="notice error-text">{error}</div> : null}

      <section className="panel">
        <div className="panel-heading">
          <h2>Upcoming Visits</h2>
        </div>

        <div className="appointment-list">
          {appointments.map((appointment) => (
            <article className="appointment-item" key={appointment.id}>
              <div className="appointment-icon">
                <CalendarClock size={20} />
              </div>
              <div>
                <strong>{appointment.slotLabel}</strong>
                <p>{appointment.lead?.name} - {appointment.lead?.projectInterest}</p>
                <small>{appointment.status}</small>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

