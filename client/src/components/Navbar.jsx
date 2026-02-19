import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div
        className="navbar-brand"
        style={{ cursor: "pointer" }}
        onClick={() => navigate("/repos")}
      >
        🔍 <span>Continuum</span> CI/CD Analyzer
      </div>

      {user && (
        <div className="navbar-user">
          <img
            className="navbar-avatar"
            src={user.avatar_url}
            alt={user.login}
          />
          <span style={{ fontSize: "0.9rem" }}>{user.login}</span>
          <button className="btn btn-sm btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
