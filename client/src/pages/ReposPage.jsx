import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRepos } from "../api.js";

export default function ReposPage() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    getRepos(page)
      .then(setRepos)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [page]);

  const filtered = repos.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>Select a Repository</h2>

      <input
        className="search-input"
        placeholder="Search repositories…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No repositories found</h3>
          <p>Try a different search or check your GitHub permissions.</p>
        </div>
      ) : (
        <>
          <div className="repo-grid">
            {filtered.map((repo) => (
              <div
                key={repo.id}
                className="card"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/repos/${repo.full_name}`)}
              >
                <div className="card-title">
                  {repo.private ? "🔒" : "📂"} {repo.name}
                </div>
                <div className="card-meta" style={{ marginBottom: 6 }}>
                  {repo.full_name}
                </div>
                {repo.description && (
                  <div
                    className="card-meta"
                    style={{
                      marginBottom: 8,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {repo.description}
                  </div>
                )}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {repo.language && (
                    <span className="badge badge-info">{repo.language}</span>
                  )}
                  <span className="card-meta">
                    Updated {new Date(repo.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 24 }}>
            <button
              className="btn btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Previous
            </button>
            <span style={{ lineHeight: "32px", color: "var(--text-muted)" }}>
              Page {page}
            </span>
            <button
              className="btn btn-sm"
              disabled={repos.length < 50}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
