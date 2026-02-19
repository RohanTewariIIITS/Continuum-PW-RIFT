import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getFailedRuns, getWorkflowRuns } from "../api.js";

export default function RepoDetailPage() {
  const { owner, repo } = useParams();
  const navigate = useNavigate();

  const [tab, setTab] = useState("failed"); // "failed" | "all"
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const fetcher =
      tab === "failed"
        ? getFailedRuns(owner, repo)
        : getWorkflowRuns(owner, repo);

    fetcher
      .then(setRuns)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [owner, repo, tab]);

  const failedCount = runs.filter(
    (r) => r.conclusion === "failure"
  ).length;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/repos">Repositories</Link>
        <span>/</span>
        <span style={{ color: "var(--text)" }}>
          {owner}/{repo}
        </span>
      </div>

      <h2 style={{ marginBottom: 8 }}>
        CI/CD Workflow Runs
      </h2>
      <p style={{ color: "var(--text-muted)", marginBottom: 20, fontSize: "0.92rem" }}>
        Select a failed run to analyze its errors and get fix suggestions.
      </p>

      {/* Tab toggle */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button
          className={`btn btn-sm ${tab === "failed" ? "btn-primary" : ""}`}
          onClick={() => setTab("failed")}
        >
          Failed Runs
        </button>
        <button
          className={`btn btn-sm ${tab === "all" ? "btn-primary" : ""}`}
          onClick={() => setTab("all")}
        >
          All Runs
        </button>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : error ? (
        <div className="empty-state">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      ) : runs.length === 0 ? (
        <div className="empty-state">
          <h3>No {tab === "failed" ? "failed " : ""}workflow runs found</h3>
          <p>
            {tab === "failed"
              ? "Great news — no recent failures! Switch to 'All Runs' to see history."
              : "This repository has no GitHub Actions workflow runs yet."}
          </p>
        </div>
      ) : (
        <>
          {tab === "failed" && (
            <div className="stats-bar">
              <div className="stat-item">
                <span className="stat-number" style={{ color: "var(--danger)" }}>
                  {failedCount}
                </span>
                Failed runs
              </div>
            </div>
          )}

          {runs.map((run) => (
            <div
              key={run.id}
              className="card"
              style={{ cursor: run.conclusion === "failure" ? "pointer" : "default" }}
              onClick={() => {
                if (run.conclusion === "failure") {
                  navigate(`/repos/${owner}/${repo}/analysis/${run.id}`);
                }
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <ConclusionIcon conclusion={run.conclusion} />
                <div style={{ flex: 1 }}>
                  <div className="card-title">{run.name}</div>
                  <div className="card-meta">
                    #{run.run_number} &middot; {run.head_branch} &middot;{" "}
                    {run.head_sha} &middot;{" "}
                    {new Date(run.created_at).toLocaleString()}
                  </div>
                </div>
                <span
                  className={`badge ${
                    run.conclusion === "failure"
                      ? "badge-error"
                      : run.conclusion === "success"
                        ? "badge-success"
                        : "badge-warning"
                  }`}
                >
                  {run.conclusion || run.status}
                </span>
                {run.conclusion === "failure" && (
                  <span style={{ fontSize: "0.85rem", color: "var(--accent)" }}>
                    Analyze →
                  </span>
                )}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function ConclusionIcon({ conclusion }) {
  const style = { fontSize: "1.3rem", lineHeight: 1 };
  switch (conclusion) {
    case "failure":
      return <span style={style}>❌</span>;
    case "success":
      return <span style={style}>✅</span>;
    case "cancelled":
      return <span style={style}>⛔</span>;
    default:
      return <span style={style}>⏳</span>;
  }
}
