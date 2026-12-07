import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronDown, Copy, LogOut, Plus, RefreshCw, ShieldCheck, Star, Trash2, UserPlus, X } from "lucide-react";

import { api, clearAdminSession, getAdminEmail, getAdminRole } from "@/lib/api";
import { iconNames } from "@/lib/icons";
import { slugify } from "@/lib/slug";
import { AnalyticsPanel } from "@/pages/admin/analytics";
import { AuditPanel, DeveloperPanel } from "@/pages/admin/developer";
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
      { name: "imageUrl", label: "Image URL", type: "text" },
      { name: "icon", label: "Icon", type: "select", options: iconNames },
      { name: "sortOrder", label: "Sort order", type: "number" },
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
      { name: "iconText", label: "Icon text", type: "text" },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "equipment",
    label: "AC units",
    idColumn: "id",
    rowLabel: (row) => `${row.modelName ?? ""} · $${row.priceUsd ?? ""}`,
    fields: [
      { name: "modelName", label: "Model name", type: "text" },
      { name: "brand", label: "Brand", type: "text" },
      { name: "btuRating", label: "BTU rating", type: "number" },
      { name: "priceUsd", label: "Unit price (USD)", type: "number" },
      { name: "installationFee", label: "Installation fee (USD)", type: "number" },
      { name: "description", label: "Room description", type: "textarea" },
      { name: "features", label: "Features (one per line)", type: "lines" },
      { name: "imageUrl", label: "Image URL", type: "text" },
      { name: "arModelUrl", label: "AR model URL (.glb / .usdz)", type: "text" },
      { name: "isInverter", label: "Inverter unit", type: "bool" },
      { name: "isAvailable", label: "Available", type: "bool" },
      { name: "popular", label: "Most popular", type: "bool" },
      { name: "sortOrder", label: "Sort order", type: "number" },
    ],
  },
  {
    key: "gallery",
    label: "Portfolio",
    idColumn: "id",
    rowLabel: (row) => `${row.title ?? ""} · ${row.suburb ?? ""}`,
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "suburb", label: "Suburb", type: "text" },
      { name: "description", label: "Caption", type: "textarea" },
      {
        name: "serviceType",
        label: "Service type",
        type: "select",
        options: ["INSTALLATION", "REPAIR", "MAINTENANCE", "DIAGNOSTIC"],
        default: "INSTALLATION",
      },
      { name: "mediaUrl", label: "Media URL", type: "text" },
      { name: "alt", label: "Alt text", type: "text" },
      { name: "isVideo", label: "Video (not image)", type: "bool" },
      { name: "sortOrder", label: "Sort order", type: "number" },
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
      { name: "sortOrder", label: "Sort order", type: "number" },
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
      { name: "sortOrder", label: "Sort order", type: "number" },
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
        options: [
          "/services",
          "/brands",
          "/pricing",
          "/why-us",
          "/gallery",
          "/contact",
          "/tips",
          "/faqs",
        ],
      },
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Title", type: "text" },
      { name: "text", label: "Intro text", type: "textarea" },
    ],
  },
  {
    key: "faqs",
    label: "FAQs",
    idColumn: "id",
    rowLabel: (row) => `${row.category ?? ""} · ${row.question ?? ""}`,
    fields: [
      { name: "question", label: "Question", type: "text" },
      { name: "answer", label: "Answer", type: "longtext" },
      { name: "category", label: "Category", type: "text" },
      { name: "sortOrder", label: "Sort order", type: "number" },
      { name: "active", label: "Visible on site", type: "bool" },
    ],
  },
  {
    key: "blog-posts",
    label: "Tips & advice",
    idColumn: "id",
    rowLabel: (row) => `${row.published ? "Live" : "Draft"} · ${row.title ?? ""}`,
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "slug", label: "URL slug (from title)", type: "text", readOnly: true, derivedFrom: "title" },
      { name: "excerpt", label: "Excerpt", type: "textarea" },
      { name: "content", label: "Article content (Markdown-lite)", type: "longtext" },
      { name: "coverImageUrl", label: "Cover image URL", type: "text" },
      { name: "videoUrl", label: "Video URL (YouTube / Vimeo)", type: "text" },
      { name: "category", label: "Category", type: "text" },
      { name: "tags", label: "Tags (one per line)", type: "lines" },
      { name: "author", label: "Author", type: "text" },
      { name: "seoTitle", label: "SEO title", type: "text" },
      { name: "seoDescription", label: "SEO description", type: "textarea" },
      { name: "published", label: "Published", type: "bool" },
    ],
  },
];

function fieldToInput(field, value, onChange) {
  const common = {
    id: field.name,
    required: field.name === "name" || field.name === "title",
    readOnly: field.readOnly,
  };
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
    case "longtext":
      return (
        <textarea
          {...common}
          rows={10}
          value={String(value ?? "")}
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
      empty[field.name] =
        field.type === "bool" ? true : field.type === "number" ? 0 : (field.default ?? "");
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

  function updateField(name, value) {
    setDraft((prev) => {
      const next = { ...prev, [name]: value };
      for (const field of config.fields) {
        if (field.derivedFrom === name) next[field.name] = slugify(value);
      }
      return next;
    });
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
                <td>{String(row.sortOrder ?? "—")}</td>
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
                className={`admin-field ${["textarea", "lines", "longtext"].includes(field.type) ? "wide" : ""}`}
                key={field.name}
              >
                <span>{field.label}</span>
                {fieldToInput(field, draft[field.name], (value) => updateField(field.name, value))}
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
  const statuses = ["PENDING", "CONTACTED", "DISPATCHED_WHATSAPP", "COMPLETED", "CANCELLED"];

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
    if (!window.confirm(`Delete the request from ${quote.customerName}?`)) return;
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
                <strong>{quote.customerName}</strong>
                <span className="admin-muted">{new Date(quote.createdAt).toLocaleString()}</span>
              </div>
              <p>
                {quote.customerPhone} · {[quote.city, quote.suburb].filter(Boolean).join(" · ")}
              </p>
              <p className="admin-muted">
                {[quote.service, quote.brand, quote.capacity].filter(Boolean).join(" · ")}
              </p>
              {quote.calculatedBtu > 0 && (
                <p className="admin-muted">
                  {quote.roomLength}m × {quote.roomWidth}m ·{" "}
                  {Number(quote.calculatedBtu).toLocaleString()} BTU · est. $
                  {Number(quote.estimatedPrice)}
                </p>
              )}
              {quote.notes && <p className="admin-quote-notes">{quote.notes}</p>}
              <div className="admin-quote-actions">
                <select value={quote.status} onChange={(event) => void setStatus(quote, event.target.value)}>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ").toLowerCase()}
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
                Submitted {new Date(review.createdAt).toLocaleString()}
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

const complianceKeys = [
  "dpo_email",
  "potraz_licence_number",
  "potraz_licence_tier",
  "potraz_licence_issued_at",
  "potraz_licence_expires_at",
];

const localDateTimeValue = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const formatDateTime = (value) => (value ? new Date(value).toLocaleString() : "—");

const hoursBetween = (from, to) => (new Date(to).getTime() - new Date(from).getTime()) / 3_600_000;

function licenceState(form) {
  if (!form.potraz_licence_number.trim() || !form.potraz_licence_expires_at) {
    return {
      tone: "info",
      title: "POTRAZ licence details are not recorded",
      text: "Add the licence number and expiry date once issued. The public policy will not claim a licence number until one is entered here.",
    };
  }
  const expiry = new Date(form.potraz_licence_expires_at);
  const days = Math.ceil((expiry.getTime() - Date.now()) / 86_400_000);
  if (!Number.isFinite(days)) {
    return { tone: "info", title: "Check the licence expiry date", text: "The date entered is not valid." };
  }
  if (days < 0) {
    return {
      tone: "danger",
      title: "POTRAZ licence has expired",
      text: `It expired ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago. Renew immediately and update this record.`,
    };
  }
  if (days <= 90) {
    return {
      tone: "warning",
      title: "POTRAZ licence renewal is due",
      text: `${days} day${days === 1 ? "" : "s"} remain. Licences last 12 months and should be renewed at least 3 months before expiry.`,
    };
  }
  return {
    tone: "ok",
    title: "POTRAZ licence recorded",
    text: `${days} days remain before expiry.`,
  };
}

function CompliancePanel() {
  const [form, setForm] = useState({
    dpo_email: "",
    potraz_licence_number: "",
    potraz_licence_tier: "Tier 1",
    potraz_licence_issued_at: "",
    potraz_licence_expires_at: "",
  });
  const [incidents, setIncidents] = useState([]);
  const [incidentForm, setIncidentForm] = useState({
    title: "",
    description: "",
    severity: "high",
    discoveredAt: localDateTimeValue(),
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retentionResult, setRetentionResult] = useState("");
  const role = getAdminRole();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [rows, incidentRows] = await Promise.all([
        api("/admin/settings"),
        api("/admin/incidents"),
      ]);
      const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
      setForm({
        dpo_email: map.dpo_email ?? "",
        potraz_licence_number: map.potraz_licence_number ?? "",
        potraz_licence_tier: map.potraz_licence_tier ?? "Tier 1",
        potraz_licence_issued_at: map.potraz_licence_issued_at ?? "",
        potraz_licence_expires_at: map.potraz_licence_expires_at ?? "",
      });
      setIncidents(incidentRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load compliance details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveCompliance(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await Promise.all(
        complianceKeys.map((key) =>
          api(`/admin/settings/${encodeURIComponent(key)}`, {
            method: "PUT",
            body: JSON.stringify({ value: form[key] }),
          }),
        ),
      );
      setNotice("Compliance details saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save compliance details.");
    } finally {
      setBusy(false);
    }
  }

  async function runRetention() {
    if (
      !window.confirm(
        "Anonymise customer names, phone numbers, suburbs and session IDs on unconverted quotes older than 12 months?",
      )
    ) {
      return;
    }
    setBusy(true);
    setError("");
    setRetentionResult("");
    try {
      const result = await api("/admin/retention/run", { method: "POST" });
      setRetentionResult(
        result.skipped
          ? "Retention check was skipped because it ran less than 24 hours ago."
          : `${result.archived} quote record${result.archived === 1 ? "" : "s"} anonymised.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not run the retention cleanup.");
    } finally {
      setBusy(false);
    }
  }

  async function logIncident(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const created = await api("/admin/incidents", {
        method: "POST",
        body: JSON.stringify({
          ...incidentForm,
          discoveredAt: new Date(incidentForm.discoveredAt).toISOString(),
        }),
      });
      setIncidents((current) => [created, ...current]);
      setIncidentForm({
        title: "",
        description: "",
        severity: "high",
        discoveredAt: localDateTimeValue(),
      });
      setNotice("Security incident recorded. The 24-hour POTRAZ deadline is now shown below.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record the incident.");
    } finally {
      setBusy(false);
    }
  }

  async function incidentAction(incident, action) {
    setBusy(true);
    setError("");
    try {
      const updated = await api(`/admin/incidents/${incident.id}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      setIncidents((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the incident.");
    } finally {
      setBusy(false);
    }
  }

  const state = licenceState(form);

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>Compliance</h2>
          <p className="admin-muted">
            POTRAZ licensing, the Data Protection Officer contact, retention and breach deadlines.
          </p>
        </div>
        <button type="button" className="admin-ghost" onClick={() => void load()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {notice && <p className="admin-notice">{notice}</p>}
      {loading ? (
        <p className="admin-muted">Loading…</p>
      ) : (
        <>
          <div className={`compliance-alert compliance-alert-${state.tone}`}>
            <ShieldCheck size={18} />
            <div>
              <strong>{state.title}</strong>
              <p>{state.text}</p>
            </div>
          </div>

          <form className="admin-form-card" onSubmit={saveCompliance}>
            <h3>POTRAZ licence and DPO</h3>
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>DPO email</span>
                <input
                  type="email"
                  value={form.dpo_email}
                  onChange={(event) => update("dpo_email", event.target.value)}
                  placeholder="dpo@purecharge.co.zw"
                />
              </label>
              <label className="admin-field">
                <span>Licence tier</span>
                <input
                  type="text"
                  value={form.potraz_licence_tier}
                  onChange={(event) => update("potraz_licence_tier", event.target.value)}
                  placeholder="Tier 1"
                />
              </label>
              <label className="admin-field">
                <span>Licence number</span>
                <input
                  type="text"
                  value={form.potraz_licence_number}
                  onChange={(event) => update("potraz_licence_number", event.target.value)}
                  placeholder="Enter once issued"
                />
              </label>
              <label className="admin-field">
                <span>Issued on</span>
                <input
                  type="date"
                  value={form.potraz_licence_issued_at}
                  onChange={(event) => update("potraz_licence_issued_at", event.target.value)}
                />
              </label>
              <label className="admin-field">
                <span>Expires on</span>
                <input
                  type="date"
                  value={form.potraz_licence_expires_at}
                  onChange={(event) => update("potraz_licence_expires_at", event.target.value)}
                />
              </label>
            </div>
            <button type="submit" className="admin-primary" disabled={busy}>
              <ShieldCheck size={15} /> {busy ? "Saving…" : "Save compliance details"}
            </button>
          </form>

          <div className="admin-form-card">
            <h3>Data retention</h3>
            <p className="admin-muted">
              Unconverted quotes older than 12 months are anonymised automatically once a day.
              Completed jobs are kept for tax and aftercare records.
            </p>
            {retentionResult && <p className="admin-notice">{retentionResult}</p>}
            {role === "MAIN_ADMIN" && (
              <button type="button" className="admin-ghost" onClick={() => void runRetention()} disabled={busy}>
                Run retention cleanup now
              </button>
            )}
          </div>

          <div className="admin-form-card">
            <h3>Record a security incident</h3>
            <p className="admin-muted">
              Record suspected or confirmed personal data breaches. POTRAZ notification is due
              within 24 hours of discovery, and high-risk data subjects within 72 hours.
            </p>
            <form className="admin-form-grid" onSubmit={logIncident}>
              <label className="admin-field">
                <span>What happened</span>
                <input
                  type="text"
                  value={incidentForm.title}
                  onChange={(event) => setIncidentForm((current) => ({ ...current, title: event.target.value }))}
                  placeholder="Short incident title"
                  required
                  minLength={5}
                />
              </label>
              <label className="admin-field">
                <span>Severity</span>
                <select
                  value={incidentForm.severity}
                  onChange={(event) => setIncidentForm((current) => ({ ...current, severity: event.target.value }))}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </label>
              <label className="admin-field">
                <span>Discovered at</span>
                <input
                  type="datetime-local"
                  value={incidentForm.discoveredAt}
                  onChange={(event) => setIncidentForm((current) => ({ ...current, discoveredAt: event.target.value }))}
                  required
                />
              </label>
              <label className="admin-field admin-field-wide">
                <span>Description and affected data</span>
                <textarea
                  rows={3}
                  value={incidentForm.description}
                  onChange={(event) => setIncidentForm((current) => ({ ...current, description: event.target.value }))}
                  required
                  minLength={10}
                />
              </label>
              <button type="submit" className="admin-primary" disabled={busy}>
                Record incident
              </button>
            </form>
          </div>

          <div className="admin-form-card">
            <h3>Security incident log</h3>
            {incidents.length === 0 ? (
              <p className="admin-muted">No incidents recorded.</p>
            ) : (
              <div className="compliance-incidents">
                {incidents.map((incident) => {
                  const potrazHours = hoursBetween(incident.discoveredAt, new Date());
                  const subjectHours = potrazHours;
                  const potrazOverdue = !incident.potrazNotifiedAt && potrazHours > 24;
                  const subjectsOverdue = !incident.subjectsNotifiedAt && subjectHours > 72;
                  return (
                    <article className="compliance-incident" key={incident.id}>
                      <div className="admin-quote-head">
                        <strong>{incident.title}</strong>
                        <span className={`compliance-severity compliance-severity-${incident.severity}`}>
                          {incident.severity}
                        </span>
                      </div>
                      <p className="admin-muted">{incident.description}</p>
                      <p className="admin-muted">
                        Discovered {formatDateTime(incident.discoveredAt)} · reported by{" "}
                        {incident.reportedBy?.email ?? "team"}
                      </p>
                      <div className="compliance-deadlines">
                        <span className={potrazOverdue ? "overdue" : ""}>
                          POTRAZ: {incident.potrazNotifiedAt ? "logged" : potrazOverdue ? "OVERDUE" : `${Math.max(0, Math.ceil(24 - potrazHours))}h left`}
                        </span>
                        <span className={subjectsOverdue ? "overdue" : ""}>
                          Subjects: {incident.subjectsNotifiedAt ? "logged" : subjectsOverdue ? "OVERDUE" : `${Math.max(0, Math.ceil(72 - subjectHours))}h left`}
                        </span>
                        <span>{incident.resolvedAt ? `Resolved ${formatDateTime(incident.resolvedAt)}` : "Open"}</span>
                      </div>
                      <div className="admin-quote-actions">
                        {!incident.potrazNotifiedAt && (
                          <button
                            type="button"
                            className="admin-ghost admin-small"
                            onClick={() => void incidentAction(incident, "notify-potraz")}
                            disabled={busy}
                          >
                            Log POTRAZ notice
                          </button>
                        )}
                        {!incident.subjectsNotifiedAt && incident.severity !== "low" && (
                          <button
                            type="button"
                            className="admin-ghost admin-small"
                            onClick={() => void incidentAction(incident, "notify-subjects")}
                            disabled={busy}
                          >
                            Log customer notice
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-ghost admin-small"
                          onClick={() => void incidentAction(incident, incident.resolvedAt ? "reopen" : "resolve")}
                          disabled={busy}
                        >
                          {incident.resolvedAt ? "Reopen" : "Resolve"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ComplianceBanner({ onOpen }) {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api("/admin/settings"), api("/admin/incidents")])
      .then(([rows, incidents]) => {
        if (cancelled) return;
        const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
        const messages = [];
        const expires = map.potraz_licence_expires_at
          ? new Date(map.potraz_licence_expires_at)
          : null;
        if (!map.potraz_licence_number || !expires) {
          messages.push("POTRAZ licence details are not recorded.");
        } else {
          const days = Math.ceil((expires.getTime() - Date.now()) / 86_400_000);
          if (days < 0) messages.push("The POTRAZ licence has expired.");
          else if (days <= 90) messages.push(`POTRAZ licence renewal is due in ${days} days.`);
        }
        const open = incidents.filter((incident) => !incident.resolvedAt);
        const overdue = open.filter(
          (incident) =>
            !incident.potrazNotifiedAt &&
            Date.now() - new Date(incident.discoveredAt).getTime() > 24 * 3_600_000,
        );
        if (overdue.length > 0) messages.push(`${overdue.length} incident(s) past the 24-hour notification deadline.`);
        else if (open.length > 0) messages.push(`${open.length} open security incident(s).`);
        setAlerts(messages);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (alerts.length === 0) return null;

  return (
    <button type="button" className="compliance-banner" onClick={onOpen}>
      <ShieldCheck size={17} />
      <span>{alerts.join(" ")}</span>
      <strong>Open compliance</strong>
    </button>
  );
}

const teamRoles = ["MAIN_ADMIN", "MANAGER", "SALES_EDITOR", "DEVELOPER"];
const roleLabel = (role) => role.replaceAll("_", " ").toLowerCase();
function TeamPanel() {
  const [data, setData] = useState({ users: [], invites: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [busy, setBusy] = useState(false);
  const me = getAdminEmail().toLowerCase();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await api("/admin/team"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the team.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function sendInvite(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await api("/admin/invites", {
        method: "POST",
        body: JSON.stringify({
          email: String(formData.get("email") ?? ""),
          role: String(formData.get("role") ?? "SALES_EDITOR"),
        }),
      });
      setInviteLink(`${window.location.origin}${result.path}`);
      setNotice(
        `Invite ready for ${result.invite.email}. Copy the one-time link below and send it to them — it expires in 24 hours.`,
      );
      form.reset();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the invite.");
    } finally {
      setBusy(false);
    }
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setNotice("Invite link copied to clipboard.");
    } catch {
      setNotice("Could not copy automatically — select the link and copy it manually.");
    }
  }

  async function revoke(invite) {
    if (!window.confirm(`Revoke the invite for ${invite.email}?`)) return;
    setError("");
    try {
      await api(`/admin/invites/${invite.id}`, { method: "DELETE" });
      setNotice(`Invite for ${invite.email} revoked.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not revoke the invite.");
    }
  }

  async function updateUser(user, patch) {
    setError("");
    try {
      await api(`/admin/users/${user.id}`, { method: "PATCH", body: JSON.stringify(patch) });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update this member.");
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-toolbar">
        <div>
          <h2>Users &amp; invites</h2>
          <p className="admin-muted">
            {data.users.length} member(s) · {data.invites.length} pending invite(s)
          </p>
        </div>
        <button type="button" className="admin-ghost" onClick={() => void load()}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {notice && <p className="admin-muted">{notice}</p>}

      <form className="admin-invite-form" onSubmit={sendInvite}>
        <label className="admin-field">
          <span>Email</span>
          <input name="email" type="email" placeholder="name@example.com" required />
        </label>
        <label className="admin-field">
          <span>Role</span>
          <select name="role" defaultValue="SALES_EDITOR">
            {teamRoles.map((role) => (
              <option key={role} value={role}>
                {roleLabel(role)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="admin-primary" disabled={busy}>
          <UserPlus size={15} /> {busy ? "Creating…" : "Create invite"}
        </button>
      </form>

      {inviteLink && (
        <div className="admin-invite-link">
          <p className="admin-muted">One-time activation link</p>
          <code>{inviteLink}</code>
          <button type="button" className="admin-ghost" onClick={() => void copyInvite()}>
            <Copy size={14} /> Copy link
          </button>
        </div>
      )}

      {loading ? (
        <p className="admin-muted">Loading…</p>
      ) : (
        <>
          {data.invites.length > 0 && (
            <div className="admin-quotes">
              <p className="admin-nav-title">Pending invites</p>
              {data.invites.map((invite) => (
                <article className="admin-quote" key={invite.id}>
                  <div className="admin-quote-head">
                    <strong>{invite.email}</strong>
                    <span className="admin-muted">
                      {roleLabel(invite.role)} · expires {new Date(invite.expiresAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="admin-quote-actions">
                    <span className="admin-muted">Invited by {invite.invitedBy?.email ?? "—"}</span>
                    <button
                      type="button"
                      className="admin-link admin-danger"
                      onClick={() => void revoke(invite)}
                    >
                      <X size={14} /> Revoke
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="admin-quotes">
            <p className="admin-nav-title">Team members</p>
            {data.users.map((user) => {
              const isMe = user.email.toLowerCase() === me;
              return (
                <article className="admin-quote" key={user.id}>
                  <div className="admin-quote-head">
                    <strong>
                      {user.fullName}
                      {isMe ? " (you)" : ""}
                    </strong>
                    <span className="admin-muted">{user.email}</span>
                  </div>
                  <p className="admin-muted">
                    {user.isActive ? "Active" : "Disabled"} · joined{" "}
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                  <div className="admin-quote-actions">
                    <select
                      value={user.role}
                      disabled={isMe}
                      onChange={(event) => void updateUser(user, { role: event.target.value })}
                    >
                      {teamRoles.map((role) => (
                        <option key={role} value={role}>
                          {roleLabel(role)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className={user.isActive ? "admin-link admin-danger" : "admin-link"}
                      disabled={isMe}
                      onClick={() => void updateUser(user, { isActive: !user.isActive })}
                    >
                      {user.isActive ? "Deactivate" : "Reactivate"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function AdminPage() {
  const navigate = useNavigate();
  const role = getAdminRole();
  const isDeveloper = role === "DEVELOPER";
  const [view, setView] = useState({ type: isDeveloper ? "settings" : "analytics" });
  const [moreContentOpen, setMoreContentOpen] = useState(false);

  const visibleResources = isDeveloper
    ? contentResources.filter((resource) => resource.key !== "equipment")
    : contentResources;
  const primaryResources = visibleResources.slice(0, 4);
  const extraResources = visibleResources.slice(4);
  const extraActive = extraResources.some(
    (resource) => view.type === "resource" && view.key === resource.key,
  );
  const activeConfig =
    view.type === "resource" ? visibleResources.find((r) => r.key === view.key) : undefined;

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
          {!isDeveloper && (
            <div className="admin-nav-section">
              <p className="admin-nav-title">Overview</p>
              <button
                type="button"
                className={view.type === "analytics" ? "active" : ""}
                onClick={() => setView({ type: "analytics" })}
              >
                Analytics
              </button>
            </div>
          )}
          {!isDeveloper && (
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
          )}
          <div className="admin-nav-section">
            <p className="admin-nav-title">Content</p>
            {primaryResources.map((resource) => (
              <button
                type="button"
                key={resource.key}
                className={view.type === "resource" && view.key === resource.key ? "active" : ""}
                onClick={() => setView({ type: "resource", key: resource.key })}
              >
                {resource.label}
              </button>
            ))}
            {extraResources.length > 0 && (
              <>
                <button
                  type="button"
                  className={`admin-nav-toggle ${moreContentOpen ? "open" : ""} ${extraActive ? "active" : ""}`}
                  aria-expanded={moreContentOpen}
                  onClick={() => setMoreContentOpen((open) => !open)}
                >
                  More content
                  <ChevronDown size={15} />
                </button>
                {moreContentOpen && (
                  <div className="admin-nav-sub">
                    {extraResources.map((resource) => (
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
                )}
              </>
            )}
          </div>
          {role === "MAIN_ADMIN" && (
            <div className="admin-nav-section">
              <p className="admin-nav-title">Team</p>
              <button
                type="button"
                className={view.type === "team" ? "active" : ""}
                onClick={() => setView({ type: "team" })}
              >
                Users &amp; invites
              </button>
            </div>
          )}
          <div className="admin-nav-section">
            <p className="admin-nav-title">Configuration</p>
            {!isDeveloper && (
              <button
                type="button"
                className={view.type === "compliance" ? "active" : ""}
                onClick={() => setView({ type: "compliance" })}
              >
                Compliance
              </button>
            )}
            <button
              type="button"
              className={view.type === "settings" ? "active" : ""}
              onClick={() => setView({ type: "settings" })}
            >
              Site settings
            </button>
            {(role === "MAIN_ADMIN" || isDeveloper) && (
              <button
                type="button"
                className={view.type === "developer" ? "active" : ""}
                onClick={() => setView({ type: "developer" })}
              >
                Developer access
              </button>
            )}
            {role === "MAIN_ADMIN" && (
              <button
                type="button"
                className={view.type === "audit" ? "active" : ""}
                onClick={() => setView({ type: "audit" })}
              >
                Activity log
              </button>
            )}
          </div>
        </aside>
        <main className="admin-main">
          {!isDeveloper && view.type !== "compliance" && (
            <ComplianceBanner onOpen={() => setView({ type: "compliance" })} />
          )}
          {view.type === "analytics" && <AnalyticsPanel />}
          {view.type === "quotes" && <QuotesPanel />}
          {view.type === "reviews" && <ReviewsPanel />}
          {view.type === "team" && <TeamPanel />}
          {view.type === "compliance" && <CompliancePanel />}
          {view.type === "settings" && <SettingsPanel />}
          {view.type === "developer" && <DeveloperPanel />}
          {view.type === "audit" && <AuditPanel />}
          {activeConfig && <ResourcePanel config={activeConfig} key={activeConfig.key} />}
        </main>
      </div>
    </div>
  );
}
