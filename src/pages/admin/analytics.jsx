import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  MessageCircle,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Users,
} from "lucide-react";

import { api } from "@/lib/api";
import "@/admin-analytics.css";

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const STATUS_LABELS = {
  PENDING: "Pending",
  CONTACTED: "Contacted",
  DISPATCHED_WHATSAPP: "WhatsApp sent",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const DONUT_COLORS = ["#2563eb", "#0ea5e9", "#14b8a6", "#f59e0b", "#8b5cf6"];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-US");

function formatMetric(metric, value) {
  if (metric === "value") return money.format(value ?? 0);
  return number.format(value ?? 0);
}

function Growth({ value }) {
  if (value === null || value === undefined) return null;
  const positive = value >= 0;
  return (
    <span className={`analytics-growth ${positive ? "up" : "down"}`}>
      {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
      {Math.abs(value)}%
    </span>
  );
}

function StatCard({ label, value, sub, growth, icon: Icon, tone = "" }) {
  return (
    <article className={`analytics-card ${tone}`}>
      <div className="analytics-card-top">
        <span>{label}</span>
        {Icon && <Icon size={17} />}
      </div>
      <strong>{value}</strong>
      <div className="analytics-card-foot">
        {growth !== undefined && <Growth value={growth} />}
        {sub && <span className="admin-muted">{sub}</span>}
      </div>
    </article>
  );
}

function TrendChart({ rows, metric, setMetric }) {
  const width = 720;
  const height = 220;
  const padding = { top: 20, right: 16, bottom: 30, left: 16 };
  const values = rows.map((row) =>
    metric === "value" ? row.value : metric === "quotes" ? row.quotes : row.pageViews,
  );
  const max = Math.max(...values, 1);
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const step = rows.length > 1 ? innerWidth / (rows.length - 1) : 0;
  const points = values.map((value, index) => {
    const x = padding.left + index * step;
    const y = padding.top + innerHeight - (value / max) * innerHeight;
    return { x, y, value, date: rows[index].date };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");
  const area = points.length
    ? `M ${points[0].x} ${padding.top + innerHeight} L ${points
        .map((point) => `${point.x} ${point.y}`)
        .join(" L ")} L ${points[points.length - 1].x} ${padding.top + innerHeight} Z`
    : "";
  const hasData = values.some((value) => value > 0);
  const labelIndexes = [...new Set([0, Math.floor((rows.length - 1) / 2), rows.length - 1])];

  return (
    <div className="analytics-panel analytics-chart-panel">
      <div className="analytics-panel-head">
        <div>
          <h3>Demand trend</h3>
          <p className="admin-muted">Daily quote value and site activity</p>
        </div>
        <div className="analytics-toggle">
          {[
            ["value", "Pipeline"],
            ["quotes", "Quotes"],
            ["pageViews", "Page views"],
          ].map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={metric === key ? "active" : ""}
              onClick={() => setMetric(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {hasData ? (
        <div className="analytics-chart-wrap">
          <span className="analytics-axis-max">{formatMetric(metric, max)}</span>
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${metric} trend`}>
            <defs>
              <linearGradient id="analyticsArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 0.5, 1].map((ratio) => (
              <line
                key={ratio}
                x1={padding.left}
                x2={width - padding.right}
                y1={padding.top + innerHeight * ratio}
                y2={padding.top + innerHeight * ratio}
                className="analytics-gridline"
              />
            ))}
            <path d={area} fill="url(#analyticsArea)" />
            <polyline points={line} className="analytics-line" />
            {points.length <= 31 &&
              points.map((point) => (
                <circle key={point.date} cx={point.x} cy={point.y} r="2.5" className="analytics-dot">
                  <title>{`${point.date}: ${formatMetric(metric, point.value)}`}</title>
                </circle>
              ))}
          </svg>
          <div className="analytics-x-labels">
            {labelIndexes.map((index) => (
              <span key={index}>
                {new Date(`${rows[index].date}T00:00:00Z`).toLocaleDateString("en-ZW", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <p className="analytics-empty">No activity in this period yet.</p>
      )}
    </div>
  );
}

function BarList({ rows, labelKey, subKey, valueKey = "count", formatCount }) {
  const max = Math.max(...rows.map((row) => row[valueKey] ?? 0), 1);
  if (rows.length === 0) return <p className="analytics-empty">No data yet.</p>;
  return (
    <div className="analytics-barlist">
      {rows.map((row) => (
        <div className="analytics-bar-row" key={`${row[labelKey]}-${row[subKey] ?? ""}`}>
          <div className="analytics-bar-label">
            <span>{row[labelKey]}</span>
            {subKey && <em>{row[subKey]}</em>}
          </div>
          <div className="analytics-bar-track">
            <span style={{ width: `${Math.max(4, ((row[valueKey] ?? 0) / max) * 100)}%` }} />
          </div>
          <strong>{formatCount ? formatCount(row) : number.format(row[valueKey] ?? 0)}</strong>
        </div>
      ))}
    </div>
  );
}

function BtuDonut({ buckets }) {
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);
  let offset = 0;
  const stops = buckets.map((bucket, index) => {
    const start = total ? offset : 0;
    offset += total ? (bucket.count / total) * 100 : 0;
    return `${DONUT_COLORS[index % DONUT_COLORS.length]} ${start}% ${offset}%`;
  });

  if (total === 0) return <p className="analytics-empty">No BTU data yet.</p>;

  return (
    <div className="analytics-donut-wrap">
      <div
        className="analytics-donut"
        style={{ background: `conic-gradient(${stops.join(", ")})` }}
      >
        <span>
          <strong>{number.format(total)}</strong>
          <em>sized quotes</em>
        </span>
      </div>
      <div className="analytics-legend">
        {buckets.map((bucket, index) => (
          <div key={bucket.label}>
            <span
              className="analytics-swatch"
              style={{ background: DONUT_COLORS[index % DONUT_COLORS.length] }}
            />
            <span>{bucket.label}</span>
            <strong>{bucket.count}</strong>
            <em>{bucket.share === null ? "—" : `${bucket.share}%`}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniBars({ rows, format = (value) => number.format(value) }) {
  const max = Math.max(...rows.map((row) => row.count), 1);
  if (rows.length === 0) return <p className="analytics-empty">No data yet.</p>;
  return (
    <div className="analytics-mini-bars">
      {rows.map((row) => (
        <div key={row.label}>
          <span>{row.label}</span>
          <div>
            <i style={{ width: `${Math.max(4, (row.count / max) * 100)}%` }} />
          </div>
          <strong>{format(row.count)}</strong>
        </div>
      ))}
    </div>
  );
}

function statusLabel(status) {
  return STATUS_LABELS[status] ?? status.replaceAll("_", " ").toLowerCase();
}

export function AnalyticsPanel() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState("value");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await api(`/admin/analytics?days=${days}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load analytics.");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void load();
  }, [load]);

  const statusRows = useMemo(() => {
    if (!data) return [];
    const total = Object.values(data.statusBreakdown).reduce((sum, value) => sum + value, 0) || 1;
    return Object.entries(data.statusBreakdown).map(([status, count]) => ({
      status,
      count,
      share: Number(((count / total) * 100).toFixed(1)),
    }));
  }, [data]);

  if (loading && !data) {
    return <p className="admin-muted">Loading analytics…</p>;
  }

  return (
    <div className="admin-panel analytics-panel-root">
      <div className="admin-toolbar">
        <div>
          <h2>Analytics</h2>
          <p className="admin-muted">
            Live quote pipeline, demand and engagement across Zimbabwe. Updates as visitors use the
            site.
          </p>
        </div>
        <div className="analytics-toolbar">
          <div className="analytics-range">
            {RANGES.map((range) => (
              <button
                type="button"
                key={range.days}
                className={days === range.days ? "active" : ""}
                onClick={() => setDays(range.days)}
              >
                {range.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="admin-ghost"
            onClick={() => void load()}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {data && (
        <>
          <div className="analytics-stat-grid">
            <StatCard
              label="Pipeline value"
              value={money.format(data.kpis.pipelineValue)}
              growth={data.kpis.pipelineGrowth}
              sub={`${money.format(data.kpis.completedValue)} completed`}
              icon={Activity}
            />
            <StatCard
              label="Quote requests"
              value={number.format(data.kpis.quotes)}
              growth={data.kpis.quoteGrowth}
              sub={`${money.format(data.kpis.averageQuote)} average`}
              icon={MessageCircle}
            />
            <StatCard
              label="WhatsApp conversion"
              value={
                data.kpis.conversionRate === null ? "—" : `${data.kpis.conversionRate}%`
              }
              sub={`${data.kpis.dispatches} of ${data.kpis.calculations} calculations`}
              icon={MessageCircle}
            />
            <StatCard
              label="Unique visitors"
              value={number.format(data.kpis.uniqueVisitors)}
              growth={data.kpis.pageViewGrowth}
              sub={`${number.format(data.kpis.pageViews)} page views`}
              icon={Users}
            />
            <StatCard
              label="AR launches"
              value={number.format(data.ar.launches)}
              sub={`${number.format(data.ar.modalViews)} prompt views`}
              icon={ScanLine}
            />
            <StatCard
              label="Database response"
              value={`${data.system.databaseMs} ms`}
              sub={`${data.system.api.avgMs} ms API average`}
              icon={Clock}
            />
          </div>

          <div className="analytics-grid two">
            <TrendChart rows={data.trend} metric={metric} setMetric={setMetric} />

            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>Quote pipeline</h3>
                  <p className="admin-muted">Status of requests this period</p>
                </div>
              </div>
              <div className="analytics-status-list">
                {statusRows.map((row) => (
                  <div key={row.status}>
                    <div className="analytics-status-line">
                      <span>{statusLabel(row.status)}</span>
                      <strong>{row.count}</strong>
                    </div>
                    <div className="analytics-bar-track">
                      <span style={{ width: `${row.share}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="analytics-grid two">
            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>Zimbabwe demand</h3>
                  <p className="admin-muted">Cities and suburbs requesting quotes</p>
                </div>
              </div>
              <div className="analytics-split">
                <div>
                  <h4>Cities</h4>
                  <BarList
                    rows={data.geography.cities}
                    labelKey="city"
                    valueKey="count"
                    formatCount={(row) => `${row.count} · ${money.format(row.value)}`}
                  />
                </div>
                <div>
                  <h4>Suburbs</h4>
                  <BarList
                    rows={data.geography.suburbs}
                    labelKey="suburb"
                    subKey="city"
                    valueKey="count"
                    formatCount={(row) => `${row.count}`}
                  />
                </div>
              </div>
            </div>

            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>BTU demand mix</h3>
                  <p className="admin-muted">Recommended unit sizes from quote inputs</p>
                </div>
              </div>
              <BtuDonut buckets={data.btu.buckets} />
              {data.btu.unsized > 0 && (
                <p className="admin-muted analytics-note">
                  {data.btu.unsized} request(s) did not include a calculated BTU.
                </p>
              )}
              <h4>Top models requested</h4>
              <MiniBars
                rows={data.btu.models.map((row) => ({ label: row.model, count: row.count }))}
              />
            </div>
          </div>

          <div className="analytics-grid three">
            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>AR performance</h3>
                  <p className="admin-muted">“See it on your wall” engagement</p>
                </div>
              </div>
              <div className="analytics-mini-stats">
                <div>
                  <span>Launches</span>
                  <strong>{data.ar.launches}</strong>
                </div>
                <div>
                  <span>Prompt views</span>
                  <strong>{data.ar.modalViews}</strong>
                </div>
                <div>
                  <span>Quote lift</span>
                  <strong>
                    {data.ar.conversionLift === null
                      ? "—"
                      : `${data.ar.conversionLift > 0 ? "+" : ""}${data.ar.conversionLift}%`}
                  </strong>
                </div>
              </div>
              <p className="admin-muted">
                AR visitors: {data.ar.quoteRate === null ? "—" : `${data.ar.quoteRate}%`} quote rate ·
                Others: {data.ar.otherQuoteRate === null ? "—" : `${data.ar.otherQuoteRate}%`}
              </p>
              <MiniBars
                rows={data.ar.devices.map((row) => ({
                  label: row.device,
                  count: row.count,
                }))}
              />
            </div>

            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>Room sizing</h3>
                  <p className="admin-muted">Patterns from instant quotes</p>
                </div>
              </div>
              <div className="analytics-mini-stats">
                <div>
                  <span>Average area</span>
                  <strong>{data.roomPatterns.averageArea} m²</strong>
                </div>
                <div>
                  <span>Median area</span>
                  <strong>{data.roomPatterns.medianArea} m²</strong>
                </div>
                <div>
                  <span>Direct sun</span>
                  <strong>
                    {data.roomPatterns.sunExposureRate === null
                      ? "—"
                      : `${data.roomPatterns.sunExposureRate}%`}
                  </strong>
                </div>
                <div>
                  <span>Occupants</span>
                  <strong>{data.roomPatterns.averageOccupants}</strong>
                </div>
                <div>
                  <span>Heavy appliances</span>
                  <strong>
                    {data.roomPatterns.applianceRate === null
                      ? "—"
                      : `${data.roomPatterns.applianceRate}%`}
                  </strong>
                </div>
              </div>
            </div>

            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>Traffic sources</h3>
                  <p className="admin-muted">First-party, cookieless tracking</p>
                </div>
              </div>
              <MiniBars
                rows={data.traffic.sources.map((row) => ({
                  label: row.source,
                  count: row.count,
                }))}
              />
              <h4>Top pages</h4>
              <MiniBars
                rows={data.traffic.pages.map((row) => ({
                  label: row.path,
                  count: row.count,
                }))}
              />
              <p className="admin-muted analytics-note">
                Optional providers: add <code>plausible_domain</code>, or{" "}
                <code>umami_script_url</code> and <code>umami_website_id</code>, in Site settings.
              </p>
            </div>
          </div>

          <div className="analytics-grid two">
            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>Operations</h3>
                  <p className="admin-muted">Developer access and pending work</p>
                </div>
              </div>
              <div className="analytics-ops">
                <div className="analytics-op-row">
                  <ShieldCheck size={17} />
                  <div>
                    <strong>
                      Developer mode {data.operations.developerMode.enabled ? "active" : "off"}
                    </strong>
                    <p className="admin-muted">
                      {data.operations.developerMode.enabled
                        ? `Expires ${new Date(data.operations.developerMode.expiresAt).toLocaleString()}`
                        : "No active maintenance window"}
                      {data.operations.developerMode.approvedBy
                        ? ` · approved by ${data.operations.developerMode.approvedBy}`
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="analytics-op-row">
                  <Users size={17} />
                  <div>
                    <strong>{data.operations.pendingReviews} review(s) awaiting moderation</strong>
                    <p className="admin-muted">Approve or reject from Customer reviews.</p>
                  </div>
                </div>
              </div>
              {data.operations.audit.length > 0 && (
                <>
                  <h4>Recent admin activity</h4>
                  <div className="analytics-audit">
                    {data.operations.audit.map((log) => (
                      <div key={log.id}>
                        <span>{log.action}</span>
                        <em>
                          {log.user?.email ?? "system"} ·{" "}
                          {new Date(log.createdAt).toLocaleString()}
                        </em>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="analytics-panel">
              <div className="analytics-panel-head">
                <div>
                  <h3>System health</h3>
                  <p className="admin-muted">In-memory API timings since server start</p>
                </div>
              </div>
              <div className="analytics-mini-stats">
                <div>
                  <span>API average</span>
                  <strong>{data.system.api.avgMs} ms</strong>
                </div>
                <div>
                  <span>API requests</span>
                  <strong>{number.format(data.system.api.requests)}</strong>
                </div>
                <div>
                  <span>Uptime</span>
                  <strong>{Math.floor(data.system.api.uptimeSeconds / 3600)}h</strong>
                </div>
              </div>
              <h4>Slowest routes</h4>
              <div className="analytics-audit">
                {data.system.api.slowest.length === 0 && (
                  <p className="admin-muted">No API requests measured yet.</p>
                )}
                {data.system.api.slowest.map((route) => (
                  <div key={route.route}>
                    <span>{route.route}</span>
                    <em>
                      {route.avgMs} ms avg · {route.requests} req
                    </em>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
