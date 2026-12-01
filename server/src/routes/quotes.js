import { Router } from "express";
import { z } from "zod";
import { query } from "../db.js";

const router = Router();

const quoteSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  phone: z.string().trim().min(5, "Phone number is required").max(40),
  area: z.string().trim().min(1, "Area is required").max(120),
  service: z.string().trim().max(120).optional().default(""),
  brand: z.string().trim().max(120).optional().default(""),
  capacity: z.string().trim().max(120).optional().default(""),
  notes: z.string().trim().max(2000).optional().default(""),
});

router.post("/quotes", async (req, res, next) => {
  const parsed = quoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Please check the form.", issues: parsed.error.flatten().fieldErrors });
    return;
  }
  const { name, phone, area, service, brand, capacity, notes } = parsed.data;
  try {
    const { rows } = await query(
      `insert into quote_requests (name, phone, area, service, brand, capacity, notes)
       values ($1, $2, $3, $4, $5, $6, $7) returning id`,
      [name, phone, area, service, brand, capacity, notes],
    );
    res.status(201).json({ id: rows[0]?.id, ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
