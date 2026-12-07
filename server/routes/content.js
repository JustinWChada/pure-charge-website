import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

const bySort = [{ sortOrder: "asc" }, { id: "asc" }];

router.get("/content", async (_req, res, next) => {
  try {
    let payload;
    try {
      payload = await loadContent();
    } catch (error) {
      // Neon suspends idle databases; the first query can time out while it wakes.
      if (error?.code !== "P1001" && error?.code !== "P2024") throw error;
      await new Promise((resolve) => setTimeout(resolve, 750));
      payload = await loadContent();
    }
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

async function loadContent() {
  const [
    settings,
    pageHeaders,
    services,
    brands,
    acUnits,
    portfolio,
    testimonials,
    reviews,
    trustReasons,
    faqs,
    posts,
  ] = await Promise.all([
    prisma.systemSetting.findMany({
      where: { key: { not: "developer_mode" } },
      select: { key: true, value: true },
    }),
    prisma.pageHeader.findMany(),
    prisma.service.findMany({ where: { active: true }, orderBy: bySort }),
    prisma.brand.findMany({ where: { active: true }, orderBy: bySort }),
    prisma.acUnit.findMany({
      where: { isAvailable: true },
      orderBy: [{ sortOrder: "asc" }, { btuRating: "asc" }],
    }),
    prisma.projectPortfolio.findMany({ where: { active: true }, orderBy: bySort }),
    prisma.testimonial.findMany({ where: { active: true }, orderBy: bySort }),
    prisma.customerReview.findMany({
      where: { status: "approved" },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 12,
      select: {
        id: true,
        name: true,
        area: true,
        service: true,
        rating: true,
        review: true,
        createdAt: true,
      },
    }),
    prisma.trustReason.findMany({ where: { active: true }, orderBy: bySort }),
    prisma.faq.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }] }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: [{ createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImageUrl: true,
        videoUrl: true,
        category: true,
        tags: true,
        author: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    settings: Object.fromEntries(settings.map((row) => [row.key, row.value ?? ""])),
    pageHeaders: Object.fromEntries(pageHeaders.map((row) => [row.path, row])),
    services,
    brands,
    acUnits: acUnits.map(({ priceUsd, installationFee, createdAt, updatedAt, ...unit }) => ({
      ...unit,
      priceUsd: Number(priceUsd),
      installationFee: Number(installationFee),
    })),
    portfolio,
    testimonials,
    reviews,
    trustReasons,
    faqs,
    posts,
  };
}

export default router;
