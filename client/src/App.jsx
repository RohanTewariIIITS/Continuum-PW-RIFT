import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AuthCallback from "./pages/AuthCallback.jsx";
import ReposPage from "./pages/ReposPage.jsx";
import RepoDetailPage from "./pages/RepoDetailPage.jsx";
import AnalysisPage from "./pages/AnalysisPage.jsx";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  if (!user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <div className="app-container">
      {user && <Navbar />}
      <Routes>
        {/* Public */}
        <Route
          path="/"
          element={
            loading ? (
              <div className="spinner" />
            ) : user ? (
              <Navigate to="/repos" replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Protected */}
        <Route
          path="/repos"
          element={
            <ProtectedRoute>
              <ReposPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/repos/:owner/:repo"
          element={
            <ProtectedRoute>
              <RepoDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/repos/:owner/:repo/analysis/:runId"
          element={
            <ProtectedRoute>
              <AnalysisPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}
