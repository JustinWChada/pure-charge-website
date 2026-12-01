import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, LogOut, Plus, RefreshCw, Star, Trash2, X } from "lucide-react";

import { api, clearAdminSession, getAdminEmail } from "@/lib/api";
import { iconNames } from "@/lib/icons";
import "@/admin.css";

const contentResources = [
  {
    key: "services",
    label: "Services",
    idColumn: "id",
    rowLabel: (row) => `${row.number ?? ""} · ${row.title ?? ""}`,
    fields: [
      { name: "number", label: "Number", type: "text" },
      { name: "label", label: "Label", type: "text" },
      { name: "title", label: "Title", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "detail", label: "Detail note", type: "text" },
      { name: "image_url", label: "Image URL", type: "text" },
      { name: "icon", label: "Icon", type: "select", options: iconNames },
      { name: "sort_order", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "brands",
    label: "Brands",
    idColumn: "id",
    rowLabel: (row) => `${row.name ?? ""} · ${row.label ?? ""}`,
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "label", label: "Label", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "badge", label: "Badge", type: "text" },
      { name: "icon_text", label: "Icon text", type: "text" },
      { name: "sort_order", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "equipment",
    label: "Pricing units",
    idColumn: "id",
    rowLabel: (row) => `${row.capacity ?? ""} · $${row.price ?? ""}`,
    fields: [
      { name: "capacity", label: "Capacity", type: "text" },
      { name: "price", label: "Price (USD)", type: "number" },
      { name: "room", label: "Room description", type: "textarea" },
      { name: "features", label: "Features (one per line)", type: "lines" },
      { name: "popular", label: "Most popular", type: "bool" },
      { name: "sort_order", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "gallery",
    label: "Gallery",
    idColumn: "id",
    rowLabel: (row) => String(row.location ?? ""),
    fields: [
      { name: "location", label: "Location", type: "text" },
      { name: "unit", label: "Unit / caption", type: "text" },
      { name: "image_url", label: "Image URL", type: "text" },
      { name: "alt", label: "Alt text", type: "text" },
      { name: "sort_order", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "testimonials",
    label: "Testimonials",
    idColumn: "id",
    rowLabel: (row) => `${row.name ?? ""} · ${row.area ?? ""}`,
    fields: [
      { name: "quote", label: "Quote", type: "textarea" },
      { name: "initials", label: "Initials", type: "text" },
      { name: "name", label: "Name", type: "text" },
      { name: "area", label: "Area", type: "text" },
      { name: "sort_order", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "trust-reasons",
    label: "Why us cards",
    idColumn: "id",
    rowLabel: (row) => String(row.title ?? ""),
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "icon", label: "Icon", type: "select", options: iconNames },
      { name: "sort_order", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "page-headers",
    label: "Page headings",
    idColumn: "path",
    rowLabel: (row) => `${row.path ?? ""} · ${row.title ?? ""}`,
    fields: [
      {
        name: "path",
        label: "Page path",
        type: "select",
        options: ["/services", "/brands", "/pricing", "/why-us", "/gallery", "/contact"],
      },
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Title", type: "text" },
      { name: "text", label: "Intro text", type: "textarea" },
    ],
  },
];

function fieldToInput(field, value, onChange) {
  const common = { id: field.name, required: field.name === "name" || field.name === "title" };
  switch (field.type) {
    case "textarea":
      return (
        <textarea
          {...common}
          rows={3}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "lines":
      return (
        <textarea
          {...common}
          rows={3}
          value={Array.isArray(value) ? value.join("\n") : String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    case "number":
      return (
        <input
          {...common}
          type="number"
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))}
        />
      );
    case "bool":
      return (
        <input
          id={field.name}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />
      );
    case "select":
      return (
        <select {...common} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)}>
          <option value="">—</option>
          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    default:
      return (
        <input
          {...common}
          type="text"
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />
      );
  }
}

function ResourcePanel({ config }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRows(await api(`/admin/${config.key}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [config.key]);

  useEffect(() => {
    void load();
    setEditing(null);
    setCreating(false);
  }, [load]);

  function startCreate() {
    const empty = {};
    for (const field of config.fields) {
      empty[field.name] = field.type === "bool" ? true : field.type === "number" ? 0 : "";
    }
    setDraft(empty);
    setEditing(null);
    setCreating(true);
  }

  function startEdit(row) {
    setDraft({ ...row });
    setCreating(false);
    setEditing(row);
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    try {
      if (editing) {
        const id = editing[config.idColumn];
        await api(`/admin/${config.key}/${id}`, {
          method: "PATCH",
          body: JSON.stringify(draft),
        });
      } else {
        await api(`/admin/${config.key}`, { method: "POST", body: JSON.stringify(draft) });
      }
      setEditing(null);
      setCreating(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete "${config.rowLabel(row)}"? This cannot be undone.`)) return;
    try {
      await api(`/admin/${config.key}/${row[config.idColumn]}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  const showForm = creating || editing !== null;

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>{config.label}</h2>
          <p className="admin-muted">{rows.length} record(s)</p>
        </div>
        <div className="admin-toolbar-actions">
          <button type="button" className="admin-ghost" onClick={() => void load()} aria-label="Refresh">
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="admin-primary" onClick={startCreate}>
            <Plus size={15} /> New
          </button>
        </div>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p className="admin-muted">Loading…</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Visible</th>
              <th>Order</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row[config.idColumn])}>
                <td>{config.rowLabel(row)}</td>
                <td>
                  {config.fields.some((f) => f.name === "active") ? (
                    row.active ? (
                      <span className="admin-pill on">Yes</span>
                    ) : (
                      <span className="admin-pill off">No</span>
                    )
                  ) : (
                    <span className="admin-muted">—</span>
                  )}
                </td>
                <td>{String(row.sort_order ?? "—")}</td>
                <td className="admin-row-actions">
                  <button type="button" className="admin-link" onClick={() => startEdit(row)}>
                    Edit
                  </button>
                  <button type="button" className="admin-link admin-danger" onClick={() => void remove(row)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <h3>{editing ? "Edit record" : "New record"}</h3>
          <div className="admin-form-grid">
            {config.fields.map((field) => (
              <label
                className={`admin-field ${field.type === "textarea" || field.type === "lines" ? "wide" : ""}`}
                key={field.name}
              >
                <span>{field.label}</span>
                {fieldToInput(field, draft[field.name], (value) =>
                  setDraft((prev) => ({ ...prev, [field.name]: value })),
                )}
              </label>
            ))}
          </div>
          <div className="admin-form-actions">
            <button type="submit" className="admin-primary">
              {editing ? "Save changes" : "Create"}
            </button>
            <button
              type="button"
              className="admin-ghost"
              onClick={() => {
                setEditing(null);
                setCreating(false);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function QuotesPanel() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const statuses = ["new", "contacted", "quoted", "closed"];

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setQuotes(await api("/admin/quotes"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load quote requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatus(quote, status) {
    try {
      await api(`/admin/quotes/${quote.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setQuotes((prev) => prev.map((q) => (q.id === quote.id ? { ...q, status } : q)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  async function remove(quote) {
    if (!window.confirm(`Delete the request from ${quote.name}?`)) return;
    try {
      await api(`/admin/quotes/${quote.id}`, { method: "DELETE" });
      setQuotes((prev) => prev.filter((q) => q.id !== quote.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.");
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>Quote requests</h2>
          <p className="admin-muted">{quotes.length} request(s)</p>
        </div>
        <button type="button" className="admin-ghost" onClick={() => void load()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {loading ? (
        <p className="admin-muted">Loading…</p>
      ) : quotes.length === 0 ? (
        <p className="admin-muted">No quote requests yet.</p>
      ) : (
        <div className="admin-quotes">
          {quotes.map((quote) => (
            <article className="admin-quote" key={quote.id}>
              <div className="admin-quote-head">
                <strong>{quote.name}</strong>
                <span className="admin-muted">{new Date(quote.created_at).toLocaleString()}</span>
              </div>
              <p>
                {quote.phone} · {quote.area}
              </p>
              <p className="admin-muted">
                {[quote.service, quote.brand, quote.capacity].filter(Boolean).join(" · ")}
              </p>
              {quote.notes && <p className="admin-quote-notes">{quote.notes}</p>}
              <div className="admin-quote-actions">
                <select value={quote.status} onChange={(event) => void setStatus(quote, event.target.value)}>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <button type="button" className="admin-link admin-danger" onClick={() => void remove(quote)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewsPanel() {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const filters = ["all", "pending", "approved", "rejected"];

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const suffix = filter === "all" ? "" : `?status=${filter}`;
      setReviews(await api(`/admin/reviews${suffix}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load customer reviews.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatus(review, status) {
    setError("");
    try {
      const updated = await api(`/admin/reviews/${review.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setReviews((prev) =>
        filter === "all"
          ? prev.map((item) => (item.id === review.id ? updated : item))
          : prev.filter((item) => item.id !== review.id),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update review status.");
    }
  }

  async function remove(review) {
    if (!window.confirm(`Delete the review from ${review.name}? This cannot be undone.`)) return;
    try {
      await api(`/admin/reviews/${review.id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((item) => item.id !== review.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete review.");
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>Customer reviews</h2>
          <p className="admin-muted">
            {filter === "all" ? "All submissions" : `${filter[0].toUpperCase()}${filter.slice(1)} reviews`}
          </p>
        </div>
        <button type="button" className="admin-ghost" onClick={() => void load()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      <div className="admin-review-filters" role="group" aria-label="Filter customer reviews">
        {filters.map((status) => (
          <button
            key={status}
            type="button"
            className={filter === status ? "active" : ""}
            onClick={() => setFilter(status)}
          >
            {status[0].toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>
      {error && <p className="admin-error">{error}</p>}
      {loading ? (
        <p className="admin-muted">Loading…</p>
      ) : reviews.length === 0 ? (
        <p className="admin-muted">No {filter === "all" ? "" : `${filter} `}reviews yet.</p>
      ) : (
        <div className="admin-quotes">
          {reviews.map((review) => (
            <article className="admin-quote admin-review" key={review.id}>
              <div className="admin-quote-head">
                <strong>{review.name}</strong>
                <span className={`admin-pill ${review.status === "approved" ? "on" : review.status === "pending" ? "pending" : "off"}`}>
                  {review.status}
                </span>
              </div>
              <p className="admin-muted">
                {[review.area, review.service].filter(Boolean).join(" · ") || "No area or service supplied"}
              </p>
              <div className="admin-review-rating" aria-label={`${review.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star key={value} size={15} className={value <= review.rating ? "filled" : ""} />
                ))}
                <span>{review.rating}/5</span>
              </div>
              <p className="admin-quote-notes">{review.review}</p>
              <div className="admin-review-meta">
                Submitted {new Date(review.created_at).toLocaleString()}
              </div>
              <div className="admin-review-actions">
                {review.status !== "approved" && (
                  <button
                    type="button"
                    className="admin-primary admin-small"
                    onClick={() => void setStatus(review, "approved")}
                  >
                    <Check size={14} /> Approve &amp; publish
                  </button>
                )}
                {review.status !== "rejected" && (
                  <button
                    type="button"
                    className="admin-ghost admin-small"
                    onClick={() => void setStatus(review, "rejected")}
                  >
                    <X size={14} /> Reject
                  </button>
                )}
                {review.status !== "pending" && (
                  <button
                    type="button"
                    className="admin-ghost admin-small"
                    onClick={() => void setStatus(review, "pending")}
                  >
                    Move to pending
                  </button>
                )}
                <button type="button" className="admin-link admin-danger" onClick={() => void remove(review)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsPanel() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newKey, setNewKey] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSettings(await api("/admin/settings"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(setting) {
    try {
      await api(`/admin/settings/${encodeURIComponent(setting.key)}`, {
        method: "PUT",
        body: JSON.stringify({ value: setting.value }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save setting.");
    }
  }

  async function remove(key) {
    if (!window.confirm(`Delete the setting "${key}"?`)) return;
    try {
      await api(`/admin/settings/${encodeURIComponent(key)}`, { method: "DELETE" });
      setSettings((prev) => prev.filter((s) => s.key !== key));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete setting.");
    }
  }

  async function addKey() {
    const key = newKey.trim();
    if (!key) return;
    await save({ key, value: "" });
    setNewKey("");
    await load();
  }

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>Site settings</h2>
          <p className="admin-muted">{settings.length} setting(s)</p>
        </div>
        <button type="button" className="admin-ghost" onClick={() => void load()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {error && <p className="admin-error">{error}</p>}
      <div className="admin-addkey">
        <input
          type="text"
          placeholder="new_setting_key"
          value={newKey}
          onChange={(event) => setNewKey(event.target.value)}
        />
        <button type="button" className="admin-primary" onClick={() => void addKey()}>
          <Plus size={15} /> Add
        </button>
      </div>
      {loading ? (
        <p className="admin-muted">Loading…</p>
      ) : (
        <div className="admin-settings-list">
          {settings.map((setting) => (
            <label className="admin-field" key={setting.key}>
              <span>
                {setting.key}{" "}
                <button type="button" className="admin-link admin-danger" onClick={() => void remove(setting.key)}>
                  remove
                </button>
              </span>
              <textarea
                rows={setting.value.length > 80 ? 3 : 1}
                value={setting.value}
                onChange={(event) =>
                  setSettings((prev) =>
                    prev.map((s) => (s.key === setting.key ? { ...s, value: event.target.value } : s)),
                  )
                }
                onBlur={() => void save(setting)}
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminPage() {
  const navigate = useNavigate();
  const [view, setView] = useState({ type: "quotes" });

  const activeConfig =
    view.type === "resource" ? contentResources.find((r) => r.key === view.key) : undefined;

  function signOut() {
    clearAdminSession();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="admin-app">
      <header className="admin-topbar">
        <Link to="/" className="admin-brand">
          PureCharge <span>CMS</span>
        </Link>
        <div className="admin-topbar-actions">
          <span className="admin-muted">{getAdminEmail()}</span>
          <Link to="/" className="admin-link">
            View site
          </Link>
          <button type="button" className="admin-ghost" onClick={signOut}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </header>
      <div className="admin-layout">
        <aside className="admin-nav">
          <div className="admin-nav-section">
            <p className="admin-nav-title">Inbox</p>
            <button
              type="button"
              className={view.type === "quotes" ? "active" : ""}
              onClick={() => setView({ type: "quotes" })}
            >
              Quote requests
            </button>
            <button
              type="button"
              className={view.type === "reviews" ? "active" : ""}
              onClick={() => setView({ type: "reviews" })}
            >
              Customer reviews
            </button>
          </div>
          <div className="admin-nav-section">
            <p className="admin-nav-title">Content</p>
            {contentResources.map((resource) => (
              <button
                type="button"
                key={resource.key}
                className={view.type === "resource" && view.key === resource.key ? "active" : ""}
                onClick={() => setView({ type: "resource", key: resource.key })}
              >
                {resource.label}
              </button>
            ))}
          </div>
          <div className="admin-nav-section">
            <p className="admin-nav-title">Configuration</p>
            <button
              type="button"
              className={view.type === "settings" ? "active" : ""}
              onClick={() => setView({ type: "settings" })}
            >
              Site settings
            </button>
          </div>
        </aside>
        <main className="admin-main">
          {view.type === "quotes" && <QuotesPanel />}
          {view.type === "reviews" && <ReviewsPanel />}
          {view.type === "settings" && <SettingsPanel />}
          {activeConfig && <ResourcePanel config={activeConfig} key={activeConfig.key} />}
        </main>
      </div>
    </div>
  );
}
