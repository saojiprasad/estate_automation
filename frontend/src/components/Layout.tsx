import { BarChart3, CalendarDays, LogOut, Users } from "lucide-react";

export type ViewName = "dashboard" | "leads" | "calendar";

export function Layout({
  activeView,
  onViewChange,
  onLogout,
  children
}: {
  activeView: ViewName;
  onViewChange: (view: ViewName) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">RE</span>
          <span>Lead Automation</span>
        </div>

        <nav className="nav-list">
          <button className={activeView === "dashboard" ? "active" : ""} onClick={() => onViewChange("dashboard")}>
            <BarChart3 size={18} />
            Dashboard
          </button>
          <button className={activeView === "leads" ? "active" : ""} onClick={() => onViewChange("leads")}>
            <Users size={18} />
            Leads
          </button>
          <button className={activeView === "calendar" ? "active" : ""} onClick={() => onViewChange("calendar")}>
            <CalendarDays size={18} />
            Calendar
          </button>
        </nav>

        <button className="logout-button" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="main-panel">{children}</main>
    </div>
  );
}

