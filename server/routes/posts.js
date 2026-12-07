import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

router.get("/posts/:slug", async (req, res, next) => {
  try {
    const post = await prisma.blogPost.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!post) {
      res.status(404).json({ error: "Post not found." });
      return;
    }
    res.json(post);
  } catch (error) {
    next(error);
  }
});

export default router;
