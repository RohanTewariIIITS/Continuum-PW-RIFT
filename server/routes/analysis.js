import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { githubFetch, githubFetchText } from "../lib/github.js";
import { analyzeLog } from "../lib/logAnalyzer.js";

const router = Router();

/**
 * GET /api/analysis/:owner/:repo/runs
 * Returns failed workflow runs for a repository.
 */
router.get("/:owner/:repo/runs", requireAuth, async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const status = req.query.status || "failure";
    const data = await githubFetch(
      `/repos/${owner}/${repo}/actions/runs?status=${status}&per_page=20`,
      req.session.githubToken
    );

    const runs = (data.workflow_runs || []).map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      conclusion: r.conclusion,
      head_branch: r.head_branch,
      head_sha: r.head_sha?.slice(0, 7),
      event: r.event,
      created_at: r.created_at,
      updated_at: r.updated_at,
      html_url: r.html_url,
      run_number: r.run_number,
    }));

    res.json(runs);
  } catch (err) {
    console.error("Analysis runs error:", err.message);
    res.status(502).json({ error: "Failed to fetch workflow runs" });
  }
});

/**
 * GET /api/analysis/:owner/:repo/runs/:runId/jobs
 * Returns jobs for a specific workflow run.
 */
router.get("/:owner/:repo/runs/:runId/jobs", requireAuth, async (req, res) => {
  try {
    const { owner, repo, runId } = req.params;
    const data = await githubFetch(
      `/repos/${owner}/${repo}/actions/runs/${runId}/jobs`,
      req.session.githubToken
    );

    const jobs = (data.jobs || []).map((j) => ({
      id: j.id,
      name: j.name,
      status: j.status,
      conclusion: j.conclusion,
      started_at: j.started_at,
      completed_at: j.completed_at,
      html_url: j.html_url,
      steps: (j.steps || []).map((s) => ({
        name: s.name,
        status: s.status,
        conclusion: s.conclusion,
        number: s.number,
      })),
    }));

    res.json(jobs);
  } catch (err) {
    console.error("Jobs error:", err.message);
    res.status(502).json({ error: "Failed to fetch jobs" });
  }
});

/**
 * GET /api/analysis/:owner/:repo/jobs/:jobId/logs
 * Fetches the raw log for a job, runs the analyzer, and returns structured errors.
 */
router.get("/:owner/:repo/jobs/:jobId/logs", requireAuth, async (req, res) => {
  try {
    const { owner, repo, jobId } = req.params;

    // GitHub returns a 302 redirect to the log download URL
    const logUrl = `https://api.github.com/repos/${owner}/${repo}/actions/jobs/${jobId}/logs`;
    const logText = await githubFetchText(logUrl, req.session.githubToken);

    const errors = analyzeLog(logText);

    res.json({
      jobId,
      totalLines: logText.split("\n").length,
      errorsFound: errors.length,
      errors,
      // Include a truncated raw log for context (first 500 lines max)
      rawLogPreview: logText.split("\n").slice(0, 500).join("\n"),
    });
  } catch (err) {
    console.error("Log analysis error:", err.message);
    res.status(502).json({ error: "Failed to fetch or analyze job logs" });
  }
});

/**
 * POST /api/analysis/parse
 * Accepts raw log text in the body and returns analyzed errors.
 * Useful for manual paste or testing.
 */
router.post("/parse", requireAuth, (req, res) => {
  const { logText } = req.body;
  if (!logText) return res.status(400).json({ error: "logText is required" });

  const errors = analyzeLog(logText);
  res.json({
    totalLines: logText.split("\n").length,
    errorsFound: errors.length,
    errors,
  });
});

export default router;
