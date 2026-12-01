import { Router } from "express";
import { query } from "../db.js";

const router = Router();

router.get("/content", async (_req, res, next) => {
  try {
    const [settings, pageHeaders, services, brands, equipment, gallery, testimonials, reviews, trustReasons] =
      await Promise.all([
        query("select key, value from settings"),
        query("select path, eyebrow, title, text from page_headers"),
        query("select * from services where active order by sort_order, id"),
        query("select * from brands where active order by sort_order, id"),
        query("select * from equipment where active order by sort_order, id"),
        query("select * from gallery where active order by sort_order, id"),
        query("select * from testimonials where active order by sort_order, id"),
        query(
          `select id, name, area, service, rating, review, created_at
             from customer_reviews
            where status = 'approved'
            order by created_at desc, id desc
            limit 12`,
        ),
        query("select * from trust_reasons where active order by sort_order, id"),
      ]);

    res.json({
      settings: Object.fromEntries(settings.rows.map((r) => [r.key, r.value])),
      pageHeaders: Object.fromEntries(pageHeaders.rows.map((r) => [r.path, r])),
      services: services.rows,
      brands: brands.rows,
      equipment: equipment.rows,
      gallery: gallery.rows,
      testimonials: testimonials.rows,
      reviews: reviews.rows,
      trustReasons: trustReasons.rows,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
