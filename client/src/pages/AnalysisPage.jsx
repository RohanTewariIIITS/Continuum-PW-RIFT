import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getRunJobs, analyzeJobLog } from "../api.js";
import ErrorCard from "../components/ErrorCard.jsx";

export default function AnalysisPage() {
  const { owner, repo, runId } = useParams();

  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  // Current error index for the "one-by-one" stepper view
  const [currentIdx, setCurrentIdx] = useState(0);

  // Fetch jobs for this workflow run
  useEffect(() => {
    setLoading(true);
    getRunJobs(owner, repo, runId)
      .then((data) => {
        setJobs(data);
        // Auto-select the first failed job
        const failed = data.find((j) => j.conclusion === "failure");
        if (failed) setSelectedJob(failed);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [owner, repo, runId]);

  // Analyze when a job is selected
  useEffect(() => {
    if (!selectedJob) return;
    setAnalyzing(true);
    setAnalysis(null);
    setCurrentIdx(0);
    analyzeJobLog(owner, repo, selectedJob.id)
      .then(setAnalysis)
      .catch((err) => setError(err.message))
      .finally(() => setAnalyzing(false));
  }, [owner, repo, selectedJob]);

  const errors = analysis?.errors || [];
  const currentError = errors[currentIdx];

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/repos">Repos</Link>
        <span>/</span>
        <Link to={`/repos/${owner}/${repo}`}>
          {owner}/{repo}
        </Link>
        <span>/</span>
        <span style={{ color: "var(--text)" }}>Run #{runId}</span>
      </div>

      <h2 style={{ marginBottom: 8 }}>Error Analysis</h2>

      {loading ? (
        <div className="spinner" />
      ) : error && !analysis ? (
        <div className="empty-state">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* Job selector */}
          {jobs.length > 1 && (
            <div style={{ marginBottom: 20 }}>
              <label
                style={{
                  fontSize: "0.85rem",
                  color: "var(--text-muted)",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                Select Job:
              </label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {jobs.map((job) => (
                  <button
                    key={job.id}
                    className={`btn btn-sm ${
                      selectedJob?.id === job.id ? "btn-primary" : ""
                    } ${job.conclusion === "failure" ? "" : ""}`}
                    onClick={() => setSelectedJob(job)}
                  >
                    {job.conclusion === "failure" ? "❌" : "✅"} {job.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Job steps overview */}
          {selectedJob && (
            <div
              className="card"
              style={{ marginBottom: 20, padding: "14px 20px" }}
            >
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 8,
                  fontSize: "0.95rem",
                }}
              >
                Job Steps — {selectedJob.name}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {selectedJob.steps.map((step) => (
                  <span
                    key={step.number}
                    className={`badge ${
                      step.conclusion === "failure"
                        ? "badge-error"
                        : step.conclusion === "success"
                          ? "badge-success"
                          : step.conclusion === "skipped"
                            ? ""
                            : "badge-warning"
                    }`}
                    title={step.name}
                    style={{ fontSize: "0.72rem" }}
                  >
                    {step.number}. {step.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Analysis results */}
          {analyzing ? (
            <div>
              <div className="spinner" />
              <p
                style={{
                  textAlign: "center",
                  color: "var(--text-muted)",
                  marginTop: -16,
                }}
              >
                Analyzing CI/CD logs…
              </p>
            </div>
          ) : analysis ? (
            <>
              {/* Stats */}
              <div className="stats-bar">
                <div className="stat-item">
                  <span
                    className="stat-number"
                    style={{ color: "var(--danger)" }}
                  >
                    {errors.length}
                  </span>
                  Error{errors.length !== 1 && "s"} found
                </div>
                <div className="stat-item">
                  <span
                    className="stat-number"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {analysis.totalLines.toLocaleString()}
                  </span>
                  Log lines scanned
                </div>
              </div>

              {errors.length === 0 ? (
                <div className="empty-state">
                  <h3>No recognized errors</h3>
                  <p>
                    The log didn't match any known error patterns. You can
                    review the raw log on GitHub for more details.
                  </p>
                </div>
              ) : (
                <>
                  {/* Step-through pager */}
                  <div className="error-pager">
                    <button
                      className="btn btn-sm"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => i - 1)}
                    >
                      ← Previous
                    </button>
                    <span className="current">
                      Error {currentIdx + 1} of {errors.length}
                    </span>
                    <button
                      className="btn btn-sm"
                      disabled={currentIdx >= errors.length - 1}
                      onClick={() => setCurrentIdx((i) => i + 1)}
                    >
                      Next →
                    </button>
                  </div>

                  {/* Step indicators */}
                  <div className="step-indicator">
                    {errors.map((_, i) => (
                      <div
                        key={i}
                        className={`step-dot ${i === currentIdx ? "active" : ""}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => setCurrentIdx(i)}
                        title={`Error ${i + 1}`}
                      />
                    ))}
                  </div>

                  {/* Current error card */}
                  {currentError && (
                    <ErrorCard
                      key={currentError.id}
                      error={currentError}
                      index={currentIdx}
                      total={errors.length}
                    />
                  )}

                  {/* Also show all errors in a list below */}
                  <details style={{ marginTop: 32 }}>
                    <summary
                      style={{
                        cursor: "pointer",
                        color: "var(--accent)",
                        marginBottom: 16,
                        fontSize: "0.9rem",
                      }}
                    >
                      Show all {errors.length} errors at once
                    </summary>
                    {errors.map((err, i) => (
                      <ErrorCard
                        key={err.id}
                        error={err}
                        index={i}
                        total={errors.length}
                      />
                    ))}
                  </details>
                </>
              )}
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
