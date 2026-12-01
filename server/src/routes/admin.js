import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAdmin, signAdminToken } from "../auth.js";
import { query } from "../db.js";
import {
  createResource,
  deleteResource,
  listResource,
  resources,
  updateResource,
} from "../resources.js";

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});
const reviewStatusSchema = z.enum(["pending", "approved", "rejected"]);

router.post("/admin/login", async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter your email and password." });
    return;
  }
  try {
    const { rows } = await query(
      "select id, email, password_hash from admin_users where lower(email) = lower($1)",
      [parsed.data.email],
    );
    const user = rows[0];
    const valid = user ? await bcrypt.compare(parsed.data.password, user.password_hash) : false;
    if (!user || !valid) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    res.json({ token: signAdminToken({ sub: user.id, email: user.email }), email: user.email });
  } catch (error) {
    next(error);
  }
});

// Everything below requires an admin token.
router.use("/admin", requireAdmin);

router.get("/admin/reviews", async (req, res, next) => {
  const status = typeof req.query.status === "string" ? req.query.status : "";
  if (status && !reviewStatusSchema.safeParse(status).success) {
    res.status(400).json({ error: "Invalid review status." });
    return;
  }
  try {
    const { rows } = status
      ? await query(
          "select * from customer_reviews where status = $1 order by created_at desc, id desc",
          [status],
        )
      : await query(
          `select * from customer_reviews
            order by case status when 'pending' then 0 when 'approved' then 1 else 2 end,
                     created_at desc, id desc`,
        );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/reviews/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  const parsed = reviewStatusSchema.safeParse(req.body?.status);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid review id." });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid review status." });
    return;
  }
  try {
    const { rows } = await query(
      `update customer_reviews
          set status = $1,
              reviewed_at = case when $1 = 'pending' then null else now() end
        where id = $2
        returning *`,
      [parsed.data, id],
    );
    if (!rows[0]) {
      res.status(404).json({ error: "Review not found." });
      return;
    }
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete("/admin/reviews/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid review id." });
    return;
  }
  try {
    await query("delete from customer_reviews where id = $1", [id]);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.get("/admin/quotes", async (_req, res, next) => {
  try {
    const { rows } = await query("select * from quote_requests order by created_at desc");
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/quotes/:id", async (req, res, next) => {
  const status = String(req.body?.status ?? "");
  const allowed = ["new", "contacted", "quoted", "closed"];
  if (!allowed.includes(status)) {
    res.status(400).json({ error: "Invalid status." });
    return;
  }
  try {
    const { rows } = await query(
      "update quote_requests set status = $1 where id = $2 returning *",
      [status, Number(req.params.id)],
    );
    res.json(rows[0] ?? null);
  } catch (error) {
    next(error);
  }
});

router.delete("/admin/quotes/:id", async (req, res, next) => {
  try {
    await query("delete from quote_requests where id = $1", [Number(req.params.id)]);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.get("/admin/settings", async (_req, res, next) => {
  try {
    const { rows } = await query("select key, value from settings order by key");
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.put("/admin/settings/:key", async (req, res, next) => {
  const value = typeof req.body?.value === "string" ? req.body.value : "";
  try {
    const { rows } = await query(
      `insert into settings (key, value) values ($1, $2)
       on conflict (key) do update set value = excluded.value
       returning key, value`,
      [req.params.key, value],
    );
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete("/admin/settings/:key", async (req, res, next) => {
  try {
    await query("delete from settings where key = $1", [req.params.key]);
    res.status(204).end();
  } catch (error) {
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
