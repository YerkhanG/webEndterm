import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../api/authService";
import { clearToken, getToken, setToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the page loads: if we have a saved token, ask the server who we are
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    authService
      .me()
      .then(setUser)
      .catch((error) => {
        if (error.status === 401) clearToken(); // token is not valid anymore
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    const data = await authService.login({ username, password });
    setToken(data.token);
    setUser(data.user);
  }

  async function register(username, email, password) {
    const data = await authService.register({ username, email, password });
    setToken(data.token);
    setUser(data.user);
  }

  async function logout() {
    try {
      await authService.logout();
    } catch {
      // even if the server is not reachable we still log out here
    }
    clearToken();
    setUser(null);
  }

  // wait until we know if the user is logged in, so pages don't flash
  if (loading) return <p className="center-text">Loading...</p>;

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
