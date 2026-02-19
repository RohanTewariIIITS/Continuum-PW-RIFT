const API_BASE = "";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (res.status === 401) {
    // Clear any stale auth state
    throw new Error("UNAUTHORIZED");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

/* ── Auth ─────────────────────────────────────────────── */
export const getLoginUrl = () => request("/auth/github");
export const exchangeCode = (code) =>
  request("/auth/github/callback", {
    method: "POST",
    body: JSON.stringify({ code }),
  });
export const getMe = () => request("/auth/me");
export const logout = () =>
  request("/auth/logout", { method: "POST" });

/* ── Repos ───────────────────────────────────────────── */
export const getRepos = (page = 1) =>
  request(`/api/repos?page=${page}&per_page=50`);

/* ── Workflows ───────────────────────────────────────── */
export const getWorkflowRuns = (owner, repo) =>
  request(`/api/repos/${owner}/${repo}/workflows`);

/* ── Analysis ────────────────────────────────────────── */
export const getFailedRuns = (owner, repo) =>
  request(`/api/analysis/${owner}/${repo}/runs`);

export const getRunJobs = (owner, repo, runId) =>
  request(`/api/analysis/${owner}/${repo}/runs/${runId}/jobs`);

export const analyzeJobLog = (owner, repo, jobId) =>
  request(`/api/analysis/${owner}/${repo}/jobs/${jobId}/logs`);

export const parseLogText = (logText) =>
  request("/api/analysis/parse", {
    method: "POST",
    body: JSON.stringify({ logText }),
  });
