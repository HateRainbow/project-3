import { useState, useEffect } from "react";
import { ticketService } from "../services/api";
import type { Ticket } from "../services/api";

interface AdminPanelProps {
  userId: number;
}

function AdminPanel({}: AdminPanelProps) {
  const [, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    resolved: 0,
  });

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const data = await ticketService.getTickets();
      setTickets(data);

      setStats({
        total: data.length,
        new: data.filter((t) => t.statusName === "Ny").length,
        inProgress: data.filter((t) => t.statusName === "Pågående").length,
        resolved: data.filter((t) => t.statusName === "Löst").length,
      });
    } catch (err) {
      console.error("Failed to load tickets", err);
    }
  };

  return (
    <div className="admin-panel">
      <h2>📊 Admin Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Totalt</div>
        </div>
        <div className="stat-card stat-new">
          <div className="stat-value">{stats.new}</div>
          <div className="stat-label">Nya</div>
        </div>
        <div className="stat-card stat-progress">
          <div className="stat-value">{stats.inProgress}</div>
          <div className="stat-label">Pågående</div>
        </div>
        <div className="stat-card stat-resolved">
          <div className="stat-value">{stats.resolved}</div>
          <div className="stat-label">Lösta</div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;
