import { useState, useEffect } from "react";
import {
  ticketService,
  ticketStatusService,
  type Ticket,
  type TicketStatus,
} from "../services/api";

interface TicketListProps {
  userId: number;
  isAdmin: boolean;
}

function TicketList({ userId, isAdmin }: TicketListProps) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statuses, setStatuses] = useState<TicketStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTicket, setSelectedTicket] = useState<number | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ticketsData, statusesData] = await Promise.all([
        ticketService.getTickets(),
        ticketStatusService.getStatuses(),
      ]);
      setTickets(ticketsData);
      setStatuses(statusesData);
    } catch (err) {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (ticketId: number, statusId: number) => {
    setUpdatingStatus(true);
    try {
      await ticketService.updateTicketStatus(ticketId, userId, statusId);
      await loadData();
      setSelectedTicket(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async (ticketId: number) => {
    if (!confirm("Är du säker på att du vill ta bort detta ärende?")) {
      return;
    }

    try {
      await ticketService.deleteTicket(ticketId, userId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete ticket");
    }
  };

  const getStatusColor = (statusName: string) => {
    switch (statusName) {
      case "Ny":
        return "status-new";
      case "Pågående":
        return "status-progress";
      case "Löst":
        return "status-resolved";
      default:
        return "";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sv-SE", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) return <div className="loading">Laddar ärenden...</div>;
  if (error) return <div className="error-message">{error}</div>;

  if (tickets.length === 0) {
    return (
      <div className="empty-state">
        Inga ärenden ännu. Skapa det första ärendet!
      </div>
    );
  }

  return (
    <div className="ticket-list">
      {tickets.map((ticket) => (
        <div key={ticket.id} className="ticket-card">
          <div className="ticket-header">
            <h3>{ticket.title}</h3>
            <span
              className={`status-badge ${getStatusColor(ticket.statusName)}`}
            >
              {ticket.statusName}
            </span>
          </div>

          <p className="ticket-description">{ticket.description}</p>

          <div className="ticket-meta">
            <span>📅 {formatDate(ticket.dateCreated)}</span>
            <span>👤 {ticket.creatorUsername}</span>
          </div>

          <div className="ticket-actions">
            {isAdmin && (
              <>
                {selectedTicket === ticket.id ? (
                  <div className="status-selector">
                    <select
                      onChange={(e) =>
                        handleStatusChange(ticket.id, Number(e.target.value))
                      }
                      defaultValue={ticket.statusId}
                      disabled={updatingStatus}
                    >
                      {statuses.map((status) => (
                        <option key={status.id} value={status.id}>
                          {status.statusName}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setSelectedTicket(null)}
                      className="btn-secondary"
                      disabled={updatingStatus}
                    >
                      Avbryt
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setSelectedTicket(ticket.id)}
                    className="btn-primary"
                  >
                    Ändra Status
                  </button>
                )}
              </>
            )}

            {(isAdmin || ticket.creatorUserId === userId) && (
              <button
                onClick={() => handleDelete(ticket.id)}
                className="btn-danger"
              >
                Ta bort
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default TicketList;
