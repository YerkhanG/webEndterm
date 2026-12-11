import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Game Leaderboard
        </Link>
        <div className="nav-links">
          <Link to="/">Games</Link>
          {user ? (
            <>
              <Link to="/profile">{user.username}</Link>
              <button className="btn btn-light" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
