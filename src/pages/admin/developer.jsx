import { useCallback, useEffect, useState } from "react";
import { Clock, Power, ShieldCheck } from "lucide-react";

import { api } from "@/lib/api";

function useClock() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function remaining(expiresAt, now) {
  if (!expiresAt) return "";
  const diff = Math.max(0, new Date(expiresAt).getTime() - now);
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return `${hours}h ${minutes}m ${seconds}s`;
}

export function DeveloperPanel() {
  const [status, setStatus] = useState(null);
  const [hours, setHours] = useState("4");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const now = useClock();

  const load = useCallback(async () => {
    setError("");
    try {
      setStatus(await api("/admin/developer"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load developer access.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function enable(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/admin/developer/enable", {
        method: "POST",
        body: JSON.stringify({ hours: Number(hours) }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not enable developer mode.");
    } finally {
      setBusy(false);
    }
  }

  async function revoke() {
    if (!window.confirm("End developer mode now?")) return;
    setBusy(true);
    setError("");
    try {
      await api("/admin/developer/done", { method: "POST" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not end developer mode.");
    } finally {
      setBusy(false);
    }
  }

  const isDeveloper = status?.role === "DEVELOPER";

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>Developer access</h2>
          <p className="admin-muted">
            Just-in-time access for technical work. Nothing is available until a main admin grants
            a window.
          </p>
        </div>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {!status ? (
        <p className="admin-muted">Loading…</p>
      ) : (
        <>
          <div className="admin-quote">
            <div className="admin-quote-head">
              <strong>
                {status.enabled ? "Developer mode is active" : "Developer mode is off"}
              </strong>
              <span className="admin-muted">
                {status.enabled && status.expiresAt ? (
                  <>
                    <Clock size={14} /> {remaining(status.expiresAt, now)} remaining
                  </>
                ) : (
                  "No active window"
                )}
              </span>
            </div>
            {status.enabled && status.expiresAt && (
              <p className="admin-muted">
                Expires automatically at {new Date(status.expiresAt).toLocaleString()}.
              </p>
            )}
            <p className="admin-muted">
              Developer accounts can fix content and technical settings only. Customer quotes,
              reviews, team data, and equipment prices stay locked.
            </p>
            <div className="admin-quote-actions">
              {(isDeveloper || status.enabled) && (
                <button type="button" className="admin-link admin-danger" onClick={() => void revoke()} disabled={busy}>
                  <Power size={14} /> {isDeveloper ? "I'm done" : "End session"}
                </button>
              )}
            </div>
          </div>

          {!isDeveloper && (
            <form className="admin-invite-form" onSubmit={enable}>
              <label className="admin-field">
                <span>Grant window</span>
                <select value={hours} onChange={(event) => setHours(event.target.value)}>
                  <option value="1">1 hour</option>
                  <option value="4">4 hours</option>
                  <option value="8">8 hours</option>
                  <option value="24">24 hours</option>
                </select>
              </label>
              <span />
              <button type="submit" className="admin-primary" disabled={busy}>
                <ShieldCheck size={15} /> {busy ? "Working…" : "Enable developer mode"}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}

export function AuditPanel() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setLogs(await api("/admin/audit"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the activity log.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>Activity log</h2>
          <p className="admin-muted">Last {logs.length} recorded actions.</p>
        </div>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {loading ? (
        <p className="admin-muted">Loading…</p>
      ) : logs.length === 0 ? (
        <p className="admin-muted">No activity recorded yet.</p>
      ) : (
        <div className="admin-quotes">
          {logs.map((log) => (
            <article className="admin-quote" key={log.id}>
              <div className="admin-quote-head">
                <strong>{log.action}</strong>
                <span className="admin-muted">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
              <p className="admin-muted">
                {log.user?.email ?? "system"} · {log.role ? log.role.replaceAll("_", " ").toLowerCase() : "—"}
                {log.ipAddress ? ` · ${log.ipAddress}` : ""}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
