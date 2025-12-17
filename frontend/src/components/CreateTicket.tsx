import { useState } from "react";
import { ticketService } from "../services/api";

interface CreateTicketProps {
  userId: number;
  onTicketCreated: () => void;
  onCancel: () => void;
}

function CreateTicket({
  userId,
  onTicketCreated,
  onCancel,
}: CreateTicketProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await ticketService.createTicket(userId, title, description);
      setTitle("");
      setDescription("");
      onTicketCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create ticket");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-ticket-form">
      <h3>Skapa nytt ärende</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Titel</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="T.ex. Knappen fungerar inte"
            required
          />
        </div>

        <div className="form-group">
          <label>Beskrivning</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Beskriv problemet i detalj..."
            rows={4}
            required
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Skapar..." : "Skapa Ärende"}
          </button>
          <button type="button" onClick={onCancel} className="btn-secondary">
            Avbryt
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateTicket;
