import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../auth.js";
import { prisma } from "../db.js";
import { auditMutations, isMainAdmin } from "../security.js";

const router = Router();

const enableSchema = z.object({
  hours: z.number().int().min(1).max(24).default(4),
});

async function readStatus() {
  const row = await prisma.systemSetting.findUnique({ where: { key: "developer_mode" } });
  const active = Boolean(
    row?.developerModeEnabled &&
      row.developerModeExpiresAt &&
      row.developerModeExpiresAt.getTime() > Date.now(),
  );
  if (row?.developerModeEnabled && !active) {
    await prisma.systemSetting
      .update({
        where: { key: "developer_mode" },
        data: { developerModeEnabled: false, developerModeExpiresAt: null },
      })
      .catch(() => {});
  }
  return { enabled: active, expiresAt: active ? row.developerModeExpiresAt : null };
}

router.get("/admin/developer", requireAdmin, async (req, res, next) => {
  try {
    res.json({ ...(await readStatus()), role: req.user.role });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/admin/developer/enable",
  requireAdmin,
  auditMutations,
  async (req, res, next) => {
    try {
      if (!(await isMainAdmin(req.user.sub))) {
        res.status(403).json({ error: "Only a main admin can enable developer mode." });
        return;
      }
      const parsed = enableSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: "Choose a window between 1 and 24 hours." });
        return;
      }
      const expiresAt = new Date(Date.now() + parsed.data.hours * 60 * 60 * 1000);
      await prisma.systemSetting.upsert({
        where: { key: "developer_mode" },
        update: { developerModeEnabled: true, developerModeExpiresAt: expiresAt },
        create: {
          key: "developer_mode",
          value: null,
          developerModeEnabled: true,
          developerModeExpiresAt: expiresAt,
        },
      });
      res.json({ enabled: true, expiresAt });
    } catch (error) {
      next(error);
    }
  },
);

async function revoke(req, res, next) {
  try {
    const isDeveloper = req.user.role === "DEVELOPER";
    if (!isDeveloper && !(await isMainAdmin(req.user.sub))) {
      res.status(403).json({ error: "You cannot change developer mode." });
      return;
    }
    await prisma.systemSetting.upsert({
      where: { key: "developer_mode" },
      update: { developerModeEnabled: false, developerModeExpiresAt: null },
      create: { key: "developer_mode", value: null, developerModeEnabled: false },
    });
    await prisma.auditLog
      .create({
        data: {
          userId: req.user.sub,
          role: req.user.role,
          action: isDeveloper ? "developer.done" : "developer.revoke",
          endpoint: req.originalUrl.split("?")[0],
          ipAddress: req.ip ?? null,
        },
      })
      .catch(() => {});
    res.json({ enabled: false, expiresAt: null });
  } catch (error) {
    next(error);
  }
}

router.post("/admin/developer/done", requireAdmin, revoke);
router.post("/admin/developer/disable", requireAdmin, revoke);

router.get("/admin/audit", requireAdmin, async (req, res, next) => {
  try {
    if (!(await isMainAdmin(req.user.sub))) {
      res.status(403).json({ error: "Only a main admin can view the activity log." });
      return;
    }
    const logs = await prisma.auditLog.findMany({
      take: 200,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { email: true, fullName: true } } },
    });
    res.json(logs);
  } catch (error) {
    next(error);
  }
});

export default router;
