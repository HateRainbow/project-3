import { useState } from "react";
import { authService, type User } from "../services/api";

interface LoginProps {
  onLogin: (user: User) => void;
}

function Login({ onLogin }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = isRegistering
        ? await authService.register(username, password)
        : await authService.login(username, password);

      onLogin(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>🐛 Bug Tracking System</h1>
        <h2>{isRegistering ? "Registrera" : "Logga in"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Användarnamn</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>Lösenord</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Väntar..." : isRegistering ? "Registrera" : "Logga in"}
          </button>
        </form>

        <div className="toggle-mode">
          <button
            type="button"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError("");
            }}
            className="btn-link"
          >
            {isRegistering
              ? "Har du redan ett konto? Logga in"
              : "Inget konto? Registrera"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
