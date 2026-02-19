import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * /auth/callback?code=xxx
 * Receives the GitHub OAuth code, exchanges it for a session, then redirects.
 */
export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const { loginWithCode } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    const code = searchParams.get("code");
    if (!code) {
      setError("No authorization code received from GitHub.");
      return;
    }

    loginWithCode(code)
      .then(() => navigate("/repos", { replace: true }))
      .catch((err) => setError(err.message));
  }, [searchParams, loginWithCode, navigate]);

  if (error) {
    return (
      <div className="empty-state">
        <h3>Authentication Failed</h3>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={() => navigate("/")}>
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div className="spinner" style={{ minHeight: "60vh" }} />
  );
}
