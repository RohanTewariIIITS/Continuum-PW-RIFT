/**
 * errorPatterns.js
 *
 * A catalogue of known CI/CD error patterns.
 * Each entry has:
 *   - id          unique key
 *   - regex       pattern applied to each log line (case-insensitive)
 *   - category    human-readable group
 *   - severity    "error" | "warning"
 *   - title       short description of the problem
 *   - suggestion  actionable fix recommendation
 */

const patterns = [
  // ── JavaScript / Node / NPM / Yarn ───────────────────────
  {
    id: "npm-missing-dep",
    regex: /Cannot find module '([^']+)'/i,
    category: "Dependency",
    severity: "error",
    title: (m) => `Missing Node module: ${m[1]}`,
    suggestion: (m) =>
      `Run \`npm install ${m[1]}\` (or \`yarn add ${m[1]}\`) and commit the updated lock file.`,
  },
  {
    id: "npm-peer-dep",
    regex: /npm warn.*peer dep.*missing: ([^,]+)/i,
    category: "Dependency",
    severity: "warning",
    title: (m) => `Missing peer dependency: ${m[1]}`,
    suggestion: (m) =>
      `Install the peer dependency explicitly: \`npm install ${m[1]}\`.`,
  },
  {
    id: "npm-install-fail",
    regex: /npm ERR! code (E[A-Z0-9]+)/i,
    category: "Dependency",
    severity: "error",
    title: (m) => `npm install failed (${m[1]})`,
    suggestion: () =>
      `Delete \`node_modules\` and \`package-lock.json\`, then run \`npm install\` again. Check your registry settings and network.`,
  },
  {
    id: "yarn-resolution",
    regex: /error Couldn't find any versions for "([^"]+)"/i,
    category: "Dependency",
    severity: "error",
    title: (m) => `Yarn cannot resolve package: ${m[1]}`,
    suggestion: (m) =>
      `Verify the package name "${m[1]}" is correct and published to the registry.`,
  },

  // ── TypeScript ───────────────────────────────────────────
  {
    id: "ts-error",
    regex: /TS(\d+):\s*(.+)/,
    category: "TypeScript",
    severity: "error",
    title: (m) => `TypeScript error TS${m[1]}`,
    suggestion: (m) =>
      `Fix the TypeScript issue: ${m[2].trim()}. Check the file and line shown above this error.`,
  },
  {
    id: "ts-type-mismatch",
    regex: /Type '([^']+)' is not assignable to type '([^']+)'/i,
    category: "TypeScript",
    severity: "error",
    title: (m) => `Type mismatch: '${m[1]}' → '${m[2]}'`,
    suggestion: (m) =>
      `Update the value to match the expected type '${m[2]}', or widen the target type if intentional.`,
  },

  // ── ESLint / Prettier ────────────────────────────────────
  {
    id: "eslint-error",
    regex: /(\d+:\d+)\s+error\s+(.+?)\s{2,}(\S+)/,
    category: "Lint",
    severity: "error",
    title: (m) => `ESLint: ${m[3]} at ${m[1]}`,
    suggestion: (m) =>
      `Fix the lint rule \`${m[3]}\`: ${m[2]}. Run \`npx eslint --fix\` to auto-fix where possible.`,
  },

  // ── Python ───────────────────────────────────────────────
  {
    id: "py-module-not-found",
    regex: /ModuleNotFoundError: No module named '([^']+)'/,
    category: "Dependency",
    severity: "error",
    title: (m) => `Python module not found: ${m[1]}`,
    suggestion: (m) =>
      `Add \`${m[1]}\` to requirements.txt and run \`pip install -r requirements.txt\`.`,
  },
  {
    id: "py-syntax-error",
    regex: /SyntaxError: (.+)/,
    category: "Syntax",
    severity: "error",
    title: (m) => `Python SyntaxError: ${m[1]}`,
    suggestion: () =>
      `Check the referenced file for syntax issues—missing colons, brackets, or indentation problems.`,
  },
  {
    id: "py-import-error",
    regex: /ImportError: cannot import name '([^']+)'/,
    category: "Import",
    severity: "error",
    title: (m) => `Cannot import '${m[1]}'`,
    suggestion: (m) =>
      `Ensure '${m[1]}' is exported from the source module. Check for circular imports.`,
  },

  // ── Java / Gradle / Maven ────────────────────────────────
  {
    id: "java-compile-error",
    regex: /error: (.+ (?:cannot|symbol|expected).+)/i,
    category: "Compilation",
    severity: "error",
    title: (m) => `Java compile error`,
    suggestion: (m) => `Resolve compilation issue: ${m[1].trim()}.`,
  },
  {
    id: "maven-build-fail",
    regex: /\[ERROR\] Failed to execute goal (.+)/,
    category: "Build",
    severity: "error",
    title: (m) => `Maven goal failed: ${m[1].substring(0, 80)}`,
    suggestion: () =>
      `Check the Maven build output above for the root cause. Run \`mvn clean install -X\` locally for details.`,
  },

  // ── Docker ───────────────────────────────────────────────
  {
    id: "docker-build-fail",
    regex: /ERROR \[.*\]\s+(.+)/,
    category: "Docker",
    severity: "error",
    title: (m) => `Docker build error`,
    suggestion: (m) =>
      `Check the Dockerfile step that failed: ${m[1].trim()}. Ensure all required files are in the build context.`,
  },
  {
    id: "docker-image-not-found",
    regex: /manifest for (.+) not found/i,
    category: "Docker",
    severity: "error",
    title: (m) => `Docker image not found: ${m[1]}`,
    suggestion: (m) =>
      `The image "${m[1]}" does not exist in the registry. Check the tag, repository name, and registry URL.`,
  },

  // ── Test failures ────────────────────────────────────────
  {
    id: "jest-fail",
    regex: /FAIL\s+(.+\.(?:test|spec)\.[jt]sx?)/,
    category: "Test",
    severity: "error",
    title: (m) => `Jest test failed: ${m[1]}`,
    suggestion: (m) =>
      `Run \`npx jest ${m[1]}\` locally to reproduce the failure and fix the failing assertions/mocks.`,
  },
  {
    id: "pytest-fail",
    regex: /FAILED\s+(.+::\w+)/,
    category: "Test",
    severity: "error",
    title: (m) => `Pytest failed: ${m[1]}`,
    suggestion: (m) =>
      `Run \`pytest ${m[1].split("::")[0]} -k ${m[1].split("::")[1]}\` locally to debug.`,
  },
  {
    id: "test-assertion",
    regex: /AssertionError|assert\.equal|Expected .+ to (equal|be|match)/i,
    category: "Test",
    severity: "error",
    title: () => `Test assertion failure`,
    suggestion: () =>
      `A test assertion failed. Review the expected vs actual values in the log above and update the test or source code.`,
  },

  // ── Generic CI patterns ──────────────────────────────────
  {
    id: "exit-code",
    regex: /Process completed with exit code (\d+)/,
    category: "Process",
    severity: "error",
    title: (m) => `Process exited with code ${m[1]}`,
    suggestion: (m) =>
      m[1] === "137"
        ? `Exit code 137 usually means the process was killed (OOM). Increase memory limits or optimize your build.`
        : m[1] === "1"
          ? `Exit code 1 indicates a general failure. Review the log lines above for the actual error.`
          : `Exit code ${m[1]}—check the documentation for what this code means in the tool that produced it.`,
  },
  {
    id: "timeout",
    regex: /timed?\s*out|deadline exceeded|timeout/i,
    category: "Timeout",
    severity: "error",
    title: () => `Timeout / deadline exceeded`,
    suggestion: () =>
      `The step exceeded its time limit. Increase the timeout setting or optimize the step to run faster.`,
  },
  {
    id: "permission-denied",
    regex: /permission denied|EACCES|403 Forbidden/i,
    category: "Permissions",
    severity: "error",
    title: () => `Permission denied`,
    suggestion: () =>
      `A permissions issue occurred. Verify that the CI runner has the correct credentials, tokens, and file permissions.`,
  },
  {
    id: "oom",
    regex: /out of memory|heap out of memory|ENOMEM|JavaScript heap/i,
    category: "Resource",
    severity: "error",
    title: () => `Out of memory`,
    suggestion: () =>
      `The process ran out of memory. Try increasing NODE_OPTIONS="--max-old-space-size=4096" or use a larger CI runner.`,
  },
  {
    id: "network-error",
    regex: /ECONNREFUSED|ENOTFOUND|network error|fetch failed/i,
    category: "Network",
    severity: "error",
    title: () => `Network connectivity error`,
    suggestion: () =>
      `A network request failed inside CI. Check that external services/registries are reachable and that DNS and proxy settings are correct.`,
  },
  {
    id: "secret-missing",
    regex: /secret .+ (not found|is not set|was not provided)/i,
    category: "Configuration",
    severity: "error",
    title: () => `Missing CI secret / environment variable`,
    suggestion: () =>
      `A required secret or env variable is missing. Add it in your repository settings under Settings → Secrets and variables → Actions.`,
  },

  // ── Rust / Cargo ─────────────────────────────────────────
  {
    id: "cargo-error",
    regex: /error\[E(\d+)\]: (.+)/,
    category: "Compilation",
    severity: "error",
    title: (m) => `Rust compiler error E${m[1]}`,
    suggestion: (m) =>
      `Fix the Rust compile error: ${m[2].trim()}. Run \`cargo check\` locally for full details.`,
  },

  // ── Go ───────────────────────────────────────────────────
  {
    id: "go-compile",
    regex: /\.go:\d+:\d+: (.+)/,
    category: "Compilation",
    severity: "error",
    title: (m) => `Go compile error: ${m[1].substring(0, 80)}`,
    suggestion: (m) =>
      `Fix the Go issue: ${m[1]}. Run \`go build ./...\` locally to see full errors.`,
  },

  // ── C# / .NET ────────────────────────────────────────────
  {
    id: "dotnet-error",
    regex: /error (CS\d+): (.+)/,
    category: "Compilation",
    severity: "error",
    title: (m) => `.NET compiler error ${m[1]}`,
    suggestion: (m) =>
      `Fix the C# error ${m[1]}: ${m[2].trim()}. Run \`dotnet build\` locally for full output.`,
  },

  // ── Catch-all errors (lower priority – place last) ──────
  {
    id: "generic-error",
    regex: /^error[:\s]/i,
    category: "General",
    severity: "error",
    title: () => `Error detected`,
    suggestion: () =>
      `An error was detected in the CI log. Examine the surrounding log lines for context and fix the underlying issue.`,
  },
];

export default patterns;
