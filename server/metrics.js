const startedAt = Date.now();
const routes = new Map();
let totalRequests = 0;
let totalMs = 0;

function routeKey(req) {
  return req.originalUrl
    .split("?")[0]
    .replace(/\/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, "/:id")
    .replace(/\/\d+(?=\/|$)/g, "/:id");
}

export function measureApiRequests(req, res, next) {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    totalRequests += 1;
    totalMs += ms;
    const key = routeKey(req);
    const stat = routes.get(key) ?? { count: 0, totalMs: 0, maxMs: 0 };
    stat.count += 1;
    stat.totalMs += ms;
    stat.maxMs = Math.max(stat.maxMs, ms);
    routes.set(key, stat);
  });
  return next();
}

export function getApiMetrics() {
  const slowest = [...routes.entries()]
    .map(([route, stat]) => ({
      route,
      requests: stat.count,
      avgMs: Number((stat.totalMs / stat.count).toFixed(1)),
      maxMs: Number(stat.maxMs.toFixed(1)),
    }))
    .sort((a, b) => b.avgMs - a.avgMs)
    .slice(0, 5);

  return {
    requests: totalRequests,
    avgMs: totalRequests ? Number((totalMs / totalRequests).toFixed(1)) : 0,
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    slowest,
  };
}
