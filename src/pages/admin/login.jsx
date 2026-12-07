import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { api, saveAdminSession } from "@/lib/api";
import "@/admin.css";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await api("/admin/login", {
        method: "POST",
        body: JSON.stringify({
          email: String(data.get("email") ?? ""),
          password: String(data.get("password") ?? ""),
        }),
      });
      saveAdminSession(result.token, result.email, result.role);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <p className="admin-eyebrow">PureCharge CMS</p>
        <h1>Sign in</h1>
        <p className="admin-muted">Manage website content and quote requests.</p>
        <form onSubmit={handleSubmit} className="admin-login-form">
          <label className="admin-field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="admin-primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <Link to="/" className="admin-backlink">
          ← Back to website
        </Link>
      </div>
    </div>
  );
}
