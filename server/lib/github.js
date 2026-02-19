import fetch from "node-fetch";

const GITHUB_API = "https://api.github.com";

/**
 * Helper: make an authenticated request to the GitHub API.
 */
export async function githubFetch(path, token, options = {}) {
  const res = await fetch(`${GITHUB_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${res.status}: ${body}`);
  }
  return res.json();
}

/**
 * Download raw text from a URL (e.g. workflow log archives).
 */
export async function githubFetchText(url, token) {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub fetch ${res.status}: ${body}`);
  }
  return res.text();
}
