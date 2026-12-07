import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { requireAdmin, signAdminToken } from "../auth.js";
import { prisma } from "../db.js";
import { formLimiter } from "../limits.js";
import { POLICY_VERSION, consentField } from "../legal.js";
import { auditMutations } from "../security.js";

const router = Router();

const ROLES = ["MAIN_ADMIN", "MANAGER", "SALES_EDITOR", "DEVELOPER"];
const roleSchema = z.enum(ROLES);
const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: roleSchema,
});
const acceptSchema = z.object({
  token: z.string().trim().min(20).max(200),
  fullName: z.string().trim().min(2).max(80),
  password: z.string().min(8).max(72),
  consent: consentField,
});
const userUpdateSchema = z
  .object({
    role: roleSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => data.role !== undefined || data.isActive !== undefined, {
    message: "Nothing to update.",
  });

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
const invitePath = (token) => `/accept-invite?token=${encodeURIComponent(token)}`;

async function findUsableInvite(token) {
  const invite = await prisma.userInvite.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { invitedBy: { select: { fullName: true } } },
  });
  if (!invite || invite.isAccepted || invite.expiresAt <= new Date()) return null;
  return invite;
}

async function requireMainAdmin(req, res, next) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.sub } });
    if (!user || !user.isActive || user.role !== "MAIN_ADMIN") {
      res.status(403).json({ error: "Only a main admin can manage the team." });
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
}

// ─── Public invite endpoints ─────────────────────────────────────────────────

router.get("/invites/:token", async (req, res, next) => {
  try {
    const invite = await findUsableInvite(req.params.token);
    if (!invite) {
      res.status(404).json({ error: "This invitation is invalid or has expired." });
      return;
    }
    res.json({
      email: invite.email,
      role: invite.role,
      expiresAt: invite.expiresAt,
      invitedBy: invite.invitedBy?.fullName ?? "PureCharge",
    });
  } catch (error) {
    next(error);
  }
});

router.post("/invites/accept", formLimiter, async (req, res, next) => {
  const parsed = acceptSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error:
        "Enter your name, a password of at least 8 characters, and accept the Privacy Policy and Terms and Conditions.",
    });
    return;
  }
  try {
    const invite = await findUsableInvite(parsed.data.token);
    if (!invite) {
      res.status(404).json({ error: "This invitation is invalid or has expired." });
      return;
    }
    const existing = await prisma.user.findFirst({
      where: { email: { equals: invite.email, mode: "insensitive" } },
    });
    if (existing) {
      res.status(409).json({ error: "An account already exists for this email. Please sign in." });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const [user] = await prisma.$transaction([
      prisma.user.create({
        data: {
          email: invite.email,
          passwordHash,
          fullName: parsed.data.fullName,
          role: invite.role,
        },
      }),
      prisma.userInvite.update({ where: { id: invite.id }, data: { isAccepted: true } }),
      prisma.userInvite.deleteMany({ where: { email: invite.email, isAccepted: false } }),
    ]);
    res.status(201).json({
      token: signAdminToken({ sub: user.id, email: user.email, role: user.role }),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
    await prisma.auditLog
      .create({
        data: {
          userId: user.id,
          role: user.role,
          action: "invite.accept",
          endpoint: "/api/invites/accept",
          ipAddress: req.ip ?? null,
          details: {
            invitedBy: invite.invitedById,
            consentVersion: POLICY_VERSION,
            consentAt: new Date().toISOString(),
          },
        },
      })
      .catch(() => {});
  } catch (error) {
    next(error);
  }
});

// ─── Main-admin team management ──────────────────────────────────────────────

router.get("/admin/team", requireAdmin, requireMainAdmin, async (_req, res, next) => {
  try {
    const [users, invites] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: [{ createdAt: "asc" }],
      }),
      prisma.userInvite.findMany({
        where: { isAccepted: false, expiresAt: { gt: new Date() } },
        select: {
          id: true,
          email: true,
          role: true,
          expiresAt: true,
          createdAt: true,
          invitedBy: { select: { email: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    res.json({ users, invites });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/admin/invites",
  requireAdmin,
  auditMutations,
  requireMainAdmin,
  async (req, res, next) => {
  const parsed = inviteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid email address and role." });
    return;
  }
  try {
    const existing = await prisma.user.findFirst({
      where: { email: { equals: parsed.data.email, mode: "insensitive" } },
    });
    if (existing) {
      res.status(409).json({ error: "That person already has an account." });
      return;
    }
    const token = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const [, invite] = await prisma.$transaction([
      prisma.userInvite.deleteMany({
        where: { email: parsed.data.email, isAccepted: false },
      }),
      prisma.userInvite.create({
        data: {
          email: parsed.data.email,
          role: parsed.data.role,
          tokenHash: hashToken(token),
          expiresAt,
          invitedById: req.user.sub,
        },
        select: { id: true, email: true, role: true, expiresAt: true },
      }),
    ]);
    res.status(201).json({ invite, token, path: invitePath(token) });
  } catch (error) {
    next(error);
  }
});

router.delete(
  "/admin/invites/:id",
  requireAdmin,
  auditMutations,
  requireMainAdmin,
  async (req, res, next) => {
  try {
    await prisma.userInvite.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (error) {
    if (error.code === "P2025") {
      res.status(204).end();
      return;
    }
    next(error);
  }
});

router.patch(
  "/admin/users/:id",
  requireAdmin,
  auditMutations,
  requireMainAdmin,
  async (req, res, next) => {
  const parsed = userUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a role or an active state to update." });
    return;
  }
  const { id } = req.params;
  try {
    if (id === req.user.sub && (parsed.data.isActive === false || parsed.data.role !== undefined)) {
      res.status(400).json({ error: "You cannot change your own role or access." });
      return;
    }
    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      res.status(404).json({ error: "Team member not found." });
      return;
    }
    const losingAdmin =
      target.role === "MAIN_ADMIN" &&
      (parsed.data.isActive === false || (parsed.data.role && parsed.data.role !== "MAIN_ADMIN"));
    if (losingAdmin) {
      const remaining = await prisma.user.count({
        where: { role: "MAIN_ADMIN", isActive: true, id: { not: id } },
      });
      if (remaining === 0) {
        res.status(400).json({ error: "At least one active main admin is required." });
        return;
      }
    }
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(parsed.data.role ? { role: parsed.data.role } : {}),
        ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
      },
      select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true },
    });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

export default router;
