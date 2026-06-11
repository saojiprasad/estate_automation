import { useState } from "react";
import { Layout, type ViewName } from "./components/Layout";
import { clearToken, getToken } from "./services/api";
import { CalendarPage } from "./pages/CalendarPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LeadsPage } from "./pages/LeadsPage";
import { LoginPage } from "./pages/LoginPage";

export function App() {
  const [authenticated, setAuthenticated] = useState(Boolean(getToken()));
  const [view, setView] = useState<ViewName>("dashboard");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  if (!authenticated) {
    return <LoginPage onLogin={() => setAuthenticated(true)} />;
  }

  function logout() {
    clearToken();
    setAuthenticated(false);
  }

  function openLead(id: string) {
    setSelectedLeadId(id);
    setView("leads");
  }

  return (
    <Layout activeView={view} onViewChange={setView} onLogout={logout}>
      {view === "dashboard" ? <DashboardPage onOpenLead={openLead} /> : null}
      {view === "leads" ? <LeadsPage selectedLeadId={selectedLeadId} onSelectLead={setSelectedLeadId} /> : null}
      {view === "calendar" ? <CalendarPage /> : null}
    </Layout>
  );
}

