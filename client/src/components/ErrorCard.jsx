import { useState } from "react";

/**
 * Displays a single error with expandable details and fix suggestion.
 */
export default function ErrorCard({ error, index, total }) {
  const [open, setOpen] = useState(false);

  const severityClass =
    error.severity === "warning" ? "badge-warning" : "badge-error";

  return (
    <div className="error-panel">
      <div
        className={`error-panel-header ${open ? "open" : ""}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={`badge ${severityClass}`}>{error.severity}</span>
        <span className="badge badge-info">{error.category}</span>
        <span style={{ flex: 1, fontWeight: 500 }}>{error.title}</span>
        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          Line {error.line} &middot; {index + 1}/{total}
        </span>
        <span style={{ fontSize: "0.9rem" }}>{open ? "▲" : "▼"}</span>
      </div>

      {open && (
        <div className="error-panel-body">
          {/* Log context */}
          <div className="error-panel-context">{error.context}</div>

          {/* Suggested fix */}
          <div className="fix-box">
            <h4>💡 Suggested Fix</h4>
            <p dangerouslySetInnerHTML={{ __html: formatFix(error.suggestion) }} />
          </div>
        </div>
      )}
    </div>
  );
}

/** Convert backtick-wrapped text into <code> tags for display */
function formatFix(text) {
  return text.replace(/`([^`]+)`/g, "<code>$1</code>");
}
