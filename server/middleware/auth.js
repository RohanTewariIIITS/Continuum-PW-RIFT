/**
 * Middleware – ensures the user has an active session with a GitHub token.
 */
export function requireAuth(req, res, next) {
  if (!req.session?.githubToken) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}
