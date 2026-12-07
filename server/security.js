import { prisma } from "./db.js";

const WRITE_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

const PII_PATHS = [
  /^\/api\/admin\/quotes/,
  /^\/api\/admin\/reviews/,
  /^\/api\/admin\/team/,
  /^\/api\/admin\/invites/,
  /^\/api\/admin\/users/,
  /^\/api\/admin\/audit/,
];

export function auditMutations(req, res, next) {
  if (!WRITE_METHODS.has(req.method)) return next();
  const endpoint = req.originalUrl.split("?")[0];
  res.on("finish", () => {
    if (res.statusCode >= 400 || !req.user) return;
    const body = req.body && typeof req.body === "object" ? req.body : {};
    prisma.auditLog
      .create({
        data: {
          userId: req.user.sub ?? null,
          role: req.user.role ?? null,
          action: `${req.method} ${endpoint}`,
          endpoint,
          ipAddress: req.ip ?? null,
          details: { fields: Object.keys(body) },
        },
      })
      .catch(() => {});
  });
  next();
}

async function developerModeActive() {
  const row = await prisma.systemSetting.findUnique({ where: { key: "developer_mode" } });
  const active = Boolean(
    row?.developerModeEnabled &&
      row.developerModeExpiresAt &&
      row.developerModeExpiresAt.getTime() > Date.now(),
  );
  return { row, active };
}

export async function developerGuard(req, res, next) {
  if (req.user?.role !== "DEVELOPER") return next();
  const endpoint = req.originalUrl.split("?")[0];
  if (PII_PATHS.some((pattern) => pattern.test(endpoint))) {
    res.status(403).json({ error: "Developer accounts cannot access customer or team data." });
    return;
  }
  if (!WRITE_METHODS.has(req.method)) return next();
  if (endpoint.startsWith("/api/admin/equipment")) {
    res.status(403).json({ error: "Pricing and stock are managed by the sales team." });
    return;
  }
  try {
    const { row, active } = await developerModeActive();
    if (!active) {
      if (row?.developerModeEnabled) {
        await prisma.systemSetting
          .update({
            where: { key: "developer_mode" },
            data: { developerModeEnabled: false, developerModeExpiresAt: null },
          })
          .catch(() => {});
      }
      res.status(403).json({
        error: "Developer mode is not active. Ask a main admin to grant a new window.",
      });
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
}

export async function isMainAdmin(userId) {
  if (!userId) return false;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return Boolean(user?.isActive && user.role === "MAIN_ADMIN");
}
