import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { formLimiter } from "../limits.js";
import { consentEvidence, consentField } from "../legal.js";

const router = Router();

const reviewSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  area: z.string().trim().max(120).optional().default(""),
  service: z.string().trim().max(120).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(10, "Please write at least 10 characters.").max(2000),
  consent: consentField,
});

router.post("/reviews", formLimiter, async (req, res, next) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Please check the review form.", issues: parsed.error.flatten().fieldErrors });
    return;
  }

  const { name, area, service, rating, review } = parsed.data;
  try {
    const created = await prisma.customerReview.create({
      data: { name, area, service, rating, review, ...consentEvidence() },
      select: { id: true, status: true },
    });
    res.status(201).json({ id: created.id, status: created.status, ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
