import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { errorText } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // where to go after login: the page the user wanted, or the home page
  const from = location.state?.from || "/";

  // already logged in (also true right after a successful login)
  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <div className="narrow">
      <h1>Log in</h1>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={saving}>
          Log in
        </button>
        <p className="muted">
          No account yet? <Link to="/register">Sign up</Link>
        </p>
      </form>
    </div>
  );
}
