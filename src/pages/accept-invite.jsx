import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { LegalConsent } from "@/components/legal-consent";
import { api, saveAdminSession } from "@/lib/api";
import "@/admin.css";

export function AcceptInvitePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") ?? "";
  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("This invitation link is missing its token.");
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    api(`/invites/${encodeURIComponent(token)}`)
      .then((data) => {
        if (!cancelled) setInvite(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "This invitation is invalid or expired.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await api("/invites/accept", {
        method: "POST",
        body: JSON.stringify({
          token,
          fullName: String(data.get("fullName") ?? ""),
          password,
          consent: data.get("consent") === "on",
        }),
      });
      saveAdminSession(result.token, result.email, result.role);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not activate your account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <p className="admin-eyebrow">PureCharge CMS</p>
        <h1>Join the team</h1>
        {loading ? (
          <p className="admin-muted">Checking your invitation…</p>
        ) : error && !invite ? (
          <>
            <p className="admin-error" role="alert">
              {error}
            </p>
            <Link to="/admin/login" className="admin-backlink">
              Go to sign in
            </Link>
          </>
        ) : (
          <>
            <p className="admin-muted">
              {invite.invitedBy} invited <strong>{invite.email}</strong> as{" "}
              <strong>{invite.role.replaceAll("_", " ").toLowerCase()}</strong>. Set a password to
              activate your account.
            </p>
            <form onSubmit={handleSubmit} className="admin-login-form">
              <label className="admin-field">
                <span>Full name</span>
                <input name="fullName" type="text" autoComplete="name" required minLength={2} />
              </label>
              <label className="admin-field">
                <span>Password (min 8 characters)</span>
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                />
              </label>
              <label className="admin-field">
                <span>Confirm password</span>
                <input name="confirm" type="password" autoComplete="new-password" required />
              </label>
              <LegalConsent
                compact
                purpose="to create and administer my PureCharge team account"
              />
              {error && (
                <p className="admin-error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="admin-primary" disabled={busy}>
                {busy ? "Activating…" : "Activate account"}
              </button>
            </form>
          </>
        )}
        <Link to="/" className="admin-backlink">
          ← Back to website
        </Link>
      </div>
    </div>
  );
}
