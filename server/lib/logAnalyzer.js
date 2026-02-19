import patterns from "./errorPatterns.js";

/**
 * analyzeLog(logText: string)
 *
 * Scans a CI/CD log line-by-line against known error patterns and returns an
 * array of structured error objects, each with a suggested fix.
 *
 * Deduplication: identical (patternId + title) pairs are collapsed so that
 * the user sees each unique error only once.
 */
export function analyzeLog(logText) {
  const lines = logText.split("\n");
  const errors = [];
  const seen = new Set();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    for (const pattern of patterns) {
      const match = line.match(pattern.regex);
      if (!match) continue;

      const title =
        typeof pattern.title === "function"
          ? pattern.title(match)
          : pattern.title;

      const suggestion =
        typeof pattern.suggestion === "function"
          ? pattern.suggestion(match)
          : pattern.suggestion;

      const dedupeKey = `${pattern.id}::${title}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      // Gather context: up to 3 lines before and after
      const contextStart = Math.max(0, i - 3);
      const contextEnd = Math.min(lines.length - 1, i + 3);
      const context = lines.slice(contextStart, contextEnd + 1).join("\n");

      errors.push({
        id: `${pattern.id}-${i}`,
        patternId: pattern.id,
        category: pattern.category,
        severity: pattern.severity,
        title,
        suggestion,
        line: i + 1,
        rawLine: line,
        context,
      });

      break; // one pattern per line (first match wins)
    }
  }

  return errors;
}
