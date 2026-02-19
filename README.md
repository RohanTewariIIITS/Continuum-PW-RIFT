# Continuum — CI/CD Error Analyzer

A full-stack web app that lets you **sign in with GitHub**, **select any repository**, and **automatically analyze CI/CD workflow failures** — showing each error one-by-one with actionable fix suggestions.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Features

- **GitHub OAuth Login** — secure authentication via GitHub
- **Repository Browser** — search and select from all your repos (public & private)
- **Workflow Run Inspector** — view all GitHub Actions runs, filter by failed
- **Error Detection Engine** — parses CI/CD logs against 25+ error patterns covering:
  - JavaScript/Node/npm/Yarn dependency issues
  - TypeScript compilation errors
  - ESLint/Prettier lint failures
  - Python module, import, and syntax errors
  - Java/Maven/Gradle build failures
  - Docker build errors
  - Test failures (Jest, Pytest, generic assertions)
  - Rust/Cargo, Go, and C#/.NET compilation errors
  - Timeout, OOM, permission, network, and secret issues
- **One-by-One Error Stepper** — navigate through detected errors individually
- **Fix Suggestions** — each error includes a concrete, actionable fix recommendation
- **Expand All View** — option to see every error at once

---

## Architecture

```
┌─────────────────┐         ┌──────────────────────┐
│   React (Vite)  │  ←───→  │  Express API Server   │
│   Port 5173     │  proxy   │  Port 3001            │
│                 │         │                        │
│  • Login Page   │         │  /auth/github          │
│  • Repo Browser │         │  /api/repos            │
│  • Run Details  │         │  /api/analysis         │
│  • Error Viewer │         │    └─ log analyzer     │
└─────────────────┘         └───────┬──────────────┘
                                    │
                                    ▼
                            ┌──────────────┐
                            │  GitHub API   │
                            │  (OAuth +     │
                            │   Actions)    │
                            └──────────────┘
```

---

## Quick Start

### 1. Create a GitHub OAuth App

1. Go to [GitHub Developer Settings → OAuth Apps](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Fill in:
   - **Application name**: `Continuum` (or anything)
   - **Homepage URL**: `http://localhost:5173`
   - **Authorization callback URL**: `http://localhost:5173/auth/callback`
4. Click **Register application**
5. Copy your **Client ID** and generate a **Client Secret**

### 2. Configure Environment

Edit the `.env` file in the project root:

```env
GITHUB_CLIENT_ID=your_client_id_here
GITHUB_CLIENT_SECRET=your_client_secret_here
SESSION_SECRET=any_random_string_here
PORT=3001
CLIENT_URL=http://localhost:5173
```

### 3. Install & Run

```bash
# From the project root:
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..

# Start both server and client:
npm run dev
```

The app will be available at **http://localhost:5173**.

---

## Project Structure

```
Continuum_PW_RIFT/
├── .env                     # Environment variables (not committed)
├── .env.example             # Template for .env
├── package.json             # Root scripts (concurrently)
│
├── server/                  # Express backend
│   ├── index.js             # Server entry point
│   ├── package.json
│   ├── routes/
│   │   ├── auth.js          # GitHub OAuth login/logout
│   │   ├── repos.js         # Repo listing & workflow runs
│   │   └── analysis.js      # Error analysis endpoints
│   ├── lib/
│   │   ├── github.js        # GitHub API helper
│   │   ├── errorPatterns.js # 25+ CI/CD error regex patterns
│   │   └── logAnalyzer.js   # Log parsing engine
│   └── middleware/
│       └── auth.js          # Session auth middleware
│
└── client/                  # React + Vite frontend
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api.js               # API client
        ├── context/
        │   └── AuthContext.jsx   # Auth state management
        ├── components/
        │   ├── Navbar.jsx
        │   └── ErrorCard.jsx     # Error display + fix card
        └── pages/
            ├── LoginPage.jsx
            ├── AuthCallback.jsx
            ├── ReposPage.jsx
            ├── RepoDetailPage.jsx
            └── AnalysisPage.jsx
```

---

## How It Works

1. **Login** — User signs in via GitHub OAuth. The server stores the access token in a secure HTTP-only session.
2. **Select Repo** — The app lists all repos the user has access to (via `GET /user/repos`).
3. **View Runs** — For the selected repo, it fetches GitHub Actions workflow runs and highlights failures.
4. **Analyze Errors** — When the user clicks a failed run:
   - The server fetches the raw log for each failed job via the GitHub Actions API
   - The **log analyzer** scans each line against 25+ regex patterns
   - Matched errors are deduplicated and returned with context + fix suggestions
5. **Step Through** — The UI shows errors one-by-one with Previous/Next navigation, plus an "expand all" option.

---

## Supported Error Patterns

| Category      | Examples                                                        |
|---------------|-----------------------------------------------------------------|
| Dependency    | Missing npm module, peer dep, yarn resolution, pip module       |
| TypeScript    | TS errors, type mismatches                                      |
| Lint          | ESLint rule violations                                          |
| Python        | SyntaxError, ImportError, ModuleNotFoundError                   |
| Compilation   | Java, Rust/Cargo, Go, C#/.NET compile errors                   |
| Build         | Maven goals, Docker build failures, missing images              |
| Test          | Jest/Pytest failures, assertion errors                          |
| Process       | Non-zero exit codes (including OOM code 137)                    |
| Infrastructure| Timeout, permission denied, OOM, network errors, missing secrets|

---

## License

MIT
# Continuum-PW-RIFT
