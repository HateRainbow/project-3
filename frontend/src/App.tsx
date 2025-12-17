import { useState, useEffect } from "react";
import "./App.css";
import Login from "./components/Login";
import TicketList from "./components/TicketList";
import CreateTicket from "./components/CreateTicket";
import AdminPanel from "./components/AdminPanel";

interface User {
  id: number;
  username: string;
  role: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showCreateTicket, setShowCreateTicket] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem("user", JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  const handleTicketCreated = () => {
    setShowCreateTicket(false);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🐛 Bug Tracking System</h1>
        <div className="user-info">
          <span>
            Välkommen, {user.username} ({user.role})
          </span>
          <button onClick={handleLogout} className="btn-logout">
            Logga ut
          </button>
        </div>
      </header>

      <main className="app-main">
        {user.role === "Admin" && <AdminPanel userId={user.id} />}

        <div className="ticket-section">
          <div className="section-header">
            <h2>Ärenden</h2>
            {!showCreateTicket && (
              <button
                onClick={() => setShowCreateTicket(true)}
                className="btn-primary"
              >
                + Nytt Ärende
              </button>
            )}
          </div>

          {showCreateTicket && (
            <CreateTicket
              userId={user.id}
              onTicketCreated={handleTicketCreated}
              onCancel={() => setShowCreateTicket(false)}
            />
          )}

          <TicketList userId={user.id} isAdmin={user.role === "Admin"} />
        </div>
      </main>
    </div>
  );
}

export default App;
