import { Router } from "express";
import { z } from "zod";
import { query } from "../db.js";

const router = Router();

const reviewSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  area: z.string().trim().max(120).optional().default(""),
  service: z.string().trim().max(120).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(10, "Please write at least 10 characters.").max(2000),
});

router.post("/reviews", async (req, res, next) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Please check the review form.", issues: parsed.error.flatten().fieldErrors });
    return;
  }

  const { name, area, service, rating, review } = parsed.data;
  try {
    const { rows } = await query(
      `insert into customer_reviews (name, area, service, rating, review)
       values ($1, $2, $3, $4, $5)
       returning id, status`,
      [name, area, service, rating, review],
    );
    res.status(201).json({ id: rows[0].id, status: rows[0].status, ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
