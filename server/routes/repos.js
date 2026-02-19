import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { githubFetch } from "../lib/github.js";

const router = Router();

/**
 * GET /api/repos
 * List repositories the authenticated user has access to.
 */
router.get("/", requireAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 30;
    const repos = await githubFetch(
      `/user/repos?sort=updated&per_page=${perPage}&page=${page}&type=all`,
      req.session.githubToken
    );

    const simplified = repos.map((r) => ({
      id: r.id,
      name: r.name,
      full_name: r.full_name,
      private: r.private,
      description: r.description,
      language: r.language,
      updated_at: r.updated_at,
      html_url: r.html_url,
      default_branch: r.default_branch,
    }));

    res.json(simplified);
  } catch (err) {
    console.error("Repos list error:", err.message);
    res.status(502).json({ error: "Failed to fetch repositories" });
  }
});

/**
 * GET /api/repos/:owner/:repo/workflows
 * List GitHub Actions workflow runs (most recent first).
 */
router.get("/:owner/:repo/workflows", requireAuth, async (req, res) => {
  try {
    const { owner, repo } = req.params;
    const data = await githubFetch(
      `/repos/${owner}/${repo}/actions/runs?per_page=20`,
      req.session.githubToken
    );

    const runs = data.workflow_runs.map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      conclusion: r.conclusion,
      head_branch: r.head_branch,
      head_sha: r.head_sha?.slice(0, 7),
      created_at: r.created_at,
      updated_at: r.updated_at,
      html_url: r.html_url,
      run_number: r.run_number,
    }));

    res.json(runs);
  } catch (err) {
    console.error("Workflows error:", err.message);
    res.status(502).json({ error: "Failed to fetch workflow runs" });
  }
});

export default router;
