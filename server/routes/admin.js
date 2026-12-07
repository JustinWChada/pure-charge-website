import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAdmin, signAdminToken } from "../auth.js";
import { prisma } from "../db.js";
import { loginLimiter } from "../limits.js";
import { archiveUnconvertedQuotes } from "../retention.js";
import {
  createResource,
  deleteResource,
  listResource,
  resources,
  updateResource,
} from "../resources.js";
import { auditMutations, developerGuard } from "../security.js";

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});
const reviewStatusSchema = z.enum(["pending", "approved", "rejected"]);
const quoteStatusSchema = z.enum([
  "PENDING",
  "CONTACTED",
  "DISPATCHED_WHATSAPP",
  "COMPLETED",
  "CANCELLED",
]);
const incidentSchema = z.object({
  title: z.string().trim().min(5).max(160),
  description: z.string().trim().min(10).max(3000),
  severity: z.enum(["low", "medium", "high", "critical"]),
  discoveredAt: z.coerce.date().optional(),
});
const incidentActionSchema = z.object({
  action: z.enum(["notify-potraz", "notify-subjects", "resolve", "reopen"]),
});

router.post("/admin/login", loginLimiter, async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter your email and password." });
    return;
  }
  try {
    const user = await prisma.user.findFirst({
      where: { email: { equals: parsed.data.email, mode: "insensitive" } },
    });
    const valid = user?.isActive
      ? await bcrypt.compare(parsed.data.password, user.passwordHash)
      : false;
    if (!user || !valid) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    res.json({
      token: signAdminToken({ sub: user.id, email: user.email, role: user.role }),
      email: user.email,
      role: user.role,
    });
    prisma.auditLog
      .create({
        data: {
          userId: user.id,
          role: user.role,
          action: "admin.login",
          endpoint: "/api/admin/login",
          ipAddress: req.ip ?? null,
        },
      })
      .catch(() => {});
  } catch (error) {
    next(error);
  }
});

// Everything below requires an admin token.
router.use("/admin", requireAdmin, developerGuard, auditMutations);

router.get("/admin/reviews", async (req, res, next) => {
  const status = typeof req.query.status === "string" ? req.query.status : "";
  if (status && !reviewStatusSchema.safeParse(status).success) {
    res.status(400).json({ error: "Invalid review status." });
    return;
  }
  try {
    const reviews = await prisma.customerReview.findMany({
      where: status ? { status } : undefined,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/reviews/:id", async (req, res, next) => {
  const parsed = reviewStatusSchema.safeParse(req.body?.status);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid review status." });
    return;
  }
  try {
    const review = await prisma.customerReview.update({
      where: { id: req.params.id },
      data: { status: parsed.data, reviewedAt: parsed.data === "pending" ? null : new Date() },
    });
    res.json(review);
  } catch (error) {
    if (error.code === "P2025") {
      res.status(404).json({ error: "Review not found." });
      return;
    }
    next(error);
  }
});

router.delete("/admin/reviews/:id", async (req, res, next) => {
  try {
    await prisma.customerReview.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    if (error.code === "P2025") {
      res.status(204).end();
      return;
    }
    next(error);
  }
});

router.get("/admin/quotes", async (_req, res, next) => {
  try {
    const quotes = await prisma.quoteRequest.findMany({ orderBy: { createdAt: "desc" } });
    res.json(quotes);
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/quotes/:id", async (req, res, next) => {
  const parsed = quoteStatusSchema.safeParse(req.body?.status);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid status." });
    return;
  }
  try {
    const quote = await prisma.quoteRequest.update({
      where: { id: req.params.id },
      data: { status: parsed.data },
    });
    res.json(quote);
  } catch (error) {
    if (error.code === "P2025") {
      res.status(404).json({ error: "Quote not found." });
      return;
    }
    next(error);
  }
});

router.delete("/admin/quotes/:id", async (req, res, next) => {
  try {
    await prisma.quoteRequest.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    if (error.code === "P2025") {
      res.status(204).end();
      return;
    }
    next(error);
  }
});

router.get("/admin/settings", async (_req, res, next) => {
  try {
    const rows = await prisma.systemSetting.findMany({
      orderBy: { key: "asc" },
      select: { key: true, value: true },
    });
    res.json(rows.map((row) => ({ key: row.key, value: row.value ?? "" })));
  } catch (error) {
    next(error);
  }
});

router.put("/admin/settings/:key", async (req, res, next) => {
  const value = typeof req.body?.value === "string" ? req.body.value : "";
  try {
    const row = await prisma.systemSetting.upsert({
      where: { key: req.params.key },
      update: { value },
      create: { key: req.params.key, value },
      select: { key: true, value: true },
    });
    res.json({ key: row.key, value: row.value ?? "" });
  } catch (error) {
    next(error);
  }
});

router.delete("/admin/settings/:key", async (req, res, next) => {
  try {
    await prisma.systemSetting.delete({ where: { key: req.params.key } });
    res.status(204).end();
  } catch (error) {
    if (error.code === "P2025") {
      res.status(204).end();
      return;
    }
    next(error);
  }
});

router.post("/admin/retention/run", async (req, res, next) => {
  if (req.user.role !== "MAIN_ADMIN") {
    res.status(403).json({ error: "Only a main admin can run the retention cleanup." });
    return;
  }
  try {
    const result = await archiveUnconvertedQuotes({ force: true });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/admin/incidents", async (_req, res, next) => {
  try {
    const incidents = await prisma.securityIncident.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { reportedBy: { select: { email: true } } },
    });
    res.json(incidents);
  } catch (error) {
    next(error);
  }
});

router.post("/admin/incidents", async (req, res, next) => {
  const parsed = incidentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Please describe the incident, its severity and when it was discovered.",
    });
    return;
  }
  try {
    const incident = await prisma.securityIncident.create({
      data: {
        ...parsed.data,
        reportedById: req.user.sub,
      },
      include: { reportedBy: { select: { email: true } } },
    });
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/incidents/:id", async (req, res, next) => {
  const parsed = incidentActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid incident action." });
    return;
  }
  const now = new Date();
  const data = {
    "notify-potraz": { potrazNotifiedAt: now },
    "notify-subjects": { subjectsNotifiedAt: now },
    resolve: { resolvedAt: now },
    reopen: { resolvedAt: null },
  }[parsed.data.action];
  try {
    const incident = await prisma.securityIncident.update({
      where: { id: req.params.id },
      data,
      include: { reportedBy: { select: { email: true } } },
    });
    res.json(incident);
  } catch (error) {
    if (error.code === "P2025") {
      res.status(404).json({ error: "Incident not found." });
      return;
    }
    next(error);
  }
});

function assertResource(name) {
  return Object.prototype.hasOwnProperty.call(resources, name);
}

router.get("/admin/:resource", async (req, res, next) => {
  if (!assertResource(req.params.resource)) {
    res.status(404).json({ error: "Unknown resource." });
    return;
  }
  try {
    res.json(await listResource(req.params.resource));
  } catch (error) {
    next(error);
  }
});

router.post("/admin/:resource", async (req, res, next) => {
  if (!assertResource(req.params.resource)) {
    res.status(404).json({ error: "Unknown resource." });
    return;
  }
  try {
    res.status(201).json(await createResource(req.params.resource, req.body ?? {}));
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/:resource/:id", async (req, res, next) => {
  if (!assertResource(req.params.resource)) {
    res.status(404).json({ error: "Unknown resource." });
    return;
  }
  try {
    const row = await updateResource(req.params.resource, req.params.id, req.body ?? {});
    if (!row) {
      res.status(404).json({ error: "Record not found." });
      return;
    }
    res.json(row);
  } catch (error) {
    next(error);
  }
});

router.delete("/admin/:resource/:id", async (req, res, next) => {
  if (!assertResource(req.params.resource)) {
    res.status(404).json({ error: "Unknown resource." });
    return;
  }
  try {
    await deleteResource(req.params.resource, req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
