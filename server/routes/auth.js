import { Router } from "express";
import fetch from "node-fetch";

const router = Router();

/**
 * GET /auth/github
 * Redirect the user to GitHub's OAuth authorization page.
 */
router.get("/github", (_req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const redirectUri = `${process.env.CLIENT_URL || "http://localhost:5173"}/auth/callback`;
  const scope = "repo read:user user:email actions";
  const url =
    `https://github.com/login/oauth/authorize` +
    `?client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&scope=${encodeURIComponent(scope)}`;
  res.json({ url });
});

/**
 * POST /auth/github/callback
 * Exchange the temporary code for an access token, store in session.
 */
router.post("/github/callback", async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Missing code" });

  try {
    // Exchange code for access token
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      return res.status(401).json({ error: tokenData.error_description || tokenData.error });
    }

    // Fetch user profile
    const userRes = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const user = await userRes.json();

    // Store in session
    req.session.githubToken = tokenData.access_token;
    req.session.user = {
      id: user.id,
      login: user.login,
      name: user.name,
      avatar_url: user.avatar_url,
    };

    res.json({ user: req.session.user });
  } catch (err) {
    console.error("OAuth callback error:", err);
    res.status(500).json({ error: "Authentication failed" });
  }
});

/**
 * GET /auth/me  –  Return the current user (or 401).
 */
router.get("/me", (req, res) => {
  if (!req.session?.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  res.json({ user: req.session.user });
});

/**
 * POST /auth/logout
 */
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

export default router;
