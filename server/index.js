import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { apiLimiter } from "./limits.js";
import { measureApiRequests } from "./metrics.js";
import { prisma } from "./db.js";
import { startRetentionSchedule } from "./retention.js";
import adminRoutes from "./routes/admin.js";
import analyticsRoutes from "./routes/analytics.js";
import contentRoutes from "./routes/content.js";
import developerRoutes from "./routes/developer.js";
import postRoutes from "./routes/posts.js";
import quoteRoutes from "./routes/quotes.js";
import reviewRoutes from "./routes/reviews.js";
import teamRoutes from "./routes/team.js";

const app = express();

if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);
}

app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use((_req, res, next) => {
  res.setHeader("Permissions-Policy", "camera=(self), xr-spatial-tracking=(self)");
  next();
});

if (process.env.FORCE_HTTPS === "1") {
  app.use((req, res, next) => {
    if (req.secure) return next();
    res.redirect(308, `https://${req.headers.host}${req.originalUrl}`);
  });
}

const allowedOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (allowedOrigins.length > 0) {
  app.use(cors({ origin: allowedOrigins }));
}
app.use(express.json({ limit: "100kb" }));
app.use("/api", apiLimiter, measureApiRequests);

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api", analyticsRoutes);
app.use("/api", contentRoutes);
app.use("/api", postRoutes);
app.use("/api", quoteRoutes);
app.use("/api", reviewRoutes);
app.use("/api", teamRoutes);
app.use("/api", developerRoutes);
app.use("/api", adminRoutes);

// Serve the built SPA in production (npm run build).
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.get("/sitemap.xml", async (_req, res) => {
  const base = (process.env.SITE_URL ?? "https://purecharge.co.zw").replace(/\/$/, "");
  const staticPaths = [
    "/",
    "/services",
    "/brands",
    "/pricing",
    "/why-us",
    "/gallery",
    "/tips",
    "/faqs",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
  ];
  let posts = [];
  try {
    posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    });
  } catch {
    posts = [];
  }
  const entries = [
    ...staticPaths.map((route) => `<url><loc>${base}${route === "/" ? "/" : route}</loc></url>`),
    ...posts.map(
      (post) =>
        `<url><loc>${base}/tips/${post.slug}</loc><lastmod>${post.updatedAt.toISOString()}</lastmod></url>`,
    ),
  ];
  res
    .type("application/xml")
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>`);
});

const clientDist = path.resolve(__dirname, "../dist");
const clientIndex = path.join(clientDist, "index.html");
const indexTemplate = existsSync(clientIndex) ? readFileSync(clientIndex, "utf8") : null;

const SITE_URL = (process.env.SITE_URL ?? "https://purecharge.co.zw").replace(/\/$/, "");
const DEFAULT_DESCRIPTION =
  "Air conditioning supply, professional installation, repairs, and maintenance across Harare. Inverter units from $460 with flat-rate installation and local aftercare.";
const DEFAULT_IMAGE = "/images/purecharge-service-residential.jpg";
const DEFAULT_IMAGE_ALT = "A finished PureCharge air conditioning installation at a Harare home";

const pageMeta = {
  "/": {
    title: "PureCharge Climate Systems | Air Conditioning in Harare",
    description: DEFAULT_DESCRIPTION,
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    imageWidth: 1200,
    imageHeight: 900,
  },
  "/services": {
    title: "Air Conditioning Services in Harare | PureCharge",
    description:
      "Split AC supply, neat installation, fast repairs, and preventative maintenance across Greater Harare. Clear pricing and local aftercare from PureCharge.",
    image: "/images/purecharge-service-residential.jpg",
    imageAlt: "PureCharge air conditioning installation in a Harare home",
  },
  "/brands": {
    title: "Inverter AC Brands in Harare | PureCharge",
    description:
      "Compare inverter air conditioner brands supplied and installed in Harare, including Electro Master, with TCL, Hisense, LG, Samsung, and Daikin quoted on request.",
    image: "/images/purecharge-service-commercial.jpg",
    imageAlt: "Inverter air conditioning equipment supplied by PureCharge",
  },
  "/pricing": {
    title: "AC Prices & Installation Cost in Harare | PureCharge",
    description:
      "See inverter unit prices from $460 and flat-rate $90 installation in Harare. Compare 9,000 to 24,000 BTU options before you request a quote.",
    image: "/images/purecharge-service-maintenance.jpg",
    imageAlt: "PureCharge technician checking an air conditioning unit before installation",
  },
  "/why-us": {
    title: "Why Choose PureCharge | AC Specialists in Harare",
    description:
      "Measured sizing, certified installation, and local aftercare built for Harare heat, dust, and load shedding. Meet the team behind the work.",
    image: "/images/purecharge-technician.jpg",
    imageAlt: "PureCharge technician servicing a wall-mounted air conditioner",
  },
  "/gallery": {
    title: "AC Installations in Harare | PureCharge Gallery",
    description:
      "Recent split AC installations, repairs, and maintenance visits across Borrowdale, Avondale, Mount Pleasant, and Greater Harare.",
    image: "/images/purecharge-service-commercial.jpg",
    imageAlt: "Outdoor climate system installation at a Harare commercial property",
  },
  "/tips": {
    title: "Tips & Advice | AC Guides for Harare | PureCharge",
    description:
      "Practical air conditioning guides for Zimbabwean homes: load shedding protection, BTU sizing, servicing, and repair advice from PureCharge.",
    image: "/images/purecharge-service-maintenance.jpg",
    imageAlt: "PureCharge maintenance guide for Harare air conditioners",
  },
  "/faqs": {
    title: "FAQs | Air Conditioning Questions in Harare | PureCharge",
    description:
      "Straight answers on AC sizing, installation costs, load shedding, servicing, and repairs in Harare from the PureCharge team.",
    image: "/images/purecharge-technician.jpg",
    imageAlt: "PureCharge technician answering common air conditioning questions",
  },
  "/contact": {
    title: "Contact PureCharge | AC Quotes in Harare",
    description:
      "Request an air conditioning quote, ask about a unit, or book a repair in Harare. Reach PureCharge by phone or WhatsApp six days a week.",
    image: "/images/purecharge-service-residential.jpg",
    imageAlt: "A PureCharge air conditioning installation in Harare",
  },
  "/privacy-policy": {
    title: "Privacy Policy | PureCharge Climate Systems",
    description:
      "How PureCharge handles personal data under Zimbabwe's Cyber and Data Protection Act, including consent, retention, security and your rights.",
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    robots: "index, follow",
  },
  "/terms-and-conditions": {
    title: "Terms and Conditions | PureCharge Climate Systems",
    description:
      "Terms for the PureCharge website, BTU calculator, AR View, quotations and air conditioning services in Zimbabwe.",
    image: DEFAULT_IMAGE,
    imageAlt: DEFAULT_IMAGE_ALT,
    robots: "index, follow",
  },
};

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

function absoluteImage(image) {
  if (!image) return `${SITE_URL}${DEFAULT_IMAGE}`;
  return /^https?:\/\//.test(image) ? image : `${SITE_URL}${image}`;
}

function renderMeta(meta) {
  const image = absoluteImage(meta.image);
  const imageDimensions =
    meta.imageWidth && meta.imageHeight
      ? `\n    <meta property="og:image:width" content="${meta.imageWidth}" />` +
        `\n    <meta property="og:image:height" content="${meta.imageHeight}" />`
      : "";
  return `<!--seo:start-->
    <title>${escapeHtml(meta.title)}</title>
    <meta name="description" content="${escapeHtml(meta.description)}" />
    <meta name="robots" content="${meta.robots ?? "index, follow, max-image-preview:large"}" />
    <meta name="author" content="PureCharge Climate Systems" />
    <meta name="geo.region" content="ZW-HA" />
    <meta name="geo.placename" content="Harare" />
    <link rel="canonical" href="${escapeHtml(meta.canonical)}" />
    <meta property="og:site_name" content="PureCharge Climate Systems" />
    <meta property="og:locale" content="en_ZW" />
    <meta property="og:type" content="${meta.type ?? "website"}" />
    <meta property="og:title" content="${escapeHtml(meta.title)}" />
    <meta property="og:description" content="${escapeHtml(meta.description)}" />
    <meta property="og:url" content="${escapeHtml(meta.canonical)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />${imageDimensions}
    <meta property="og:image:alt" content="${escapeHtml(meta.imageAlt ?? DEFAULT_IMAGE_ALT)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(meta.title)}" />
    <meta name="twitter:description" content="${escapeHtml(meta.description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt ?? DEFAULT_IMAGE_ALT)}" />
    <!--seo:end-->`;
}

async function resolveMeta(requestPath) {
  const canonical = `${SITE_URL}${requestPath === "/" ? "/" : requestPath}`;

  if (pageMeta[requestPath]) {
    return { ...pageMeta[requestPath], canonical };
  }

  const postMatch = requestPath.match(/^\/tips\/([^/]+)$/);
  if (postMatch) {
    const slug = decodeURIComponent(postMatch[1]);
    try {
      const post = await prisma.blogPost.findFirst({
        where: { slug, published: true },
        select: {
          slug: true,
          title: true,
          excerpt: true,
          coverImageUrl: true,
          seoTitle: true,
          seoDescription: true,
        },
      });
      if (post) {
        return {
          title: post.seoTitle || `${post.title} | PureCharge`,
          description: post.seoDescription || post.excerpt,
          image: post.coverImageUrl || DEFAULT_IMAGE,
          imageAlt: post.title,
          type: "article",
          canonical: `${SITE_URL}/tips/${post.slug}`,
        };
      }
    } catch {
      // Fall through to the not-found meta if the database is unreachable.
    }
    return {
      title: "Article not found | PureCharge",
      description: "This advice article could not be found. Browse all PureCharge tips and guides instead.",
      image: DEFAULT_IMAGE,
      robots: "noindex, follow",
      canonical,
    };
  }

  if (requestPath === "/admin" || requestPath.startsWith("/admin/")) {
    return {
      title: "Admin | PureCharge Climate Systems",
      description: "PureCharge administration area.",
      image: DEFAULT_IMAGE,
      robots: "noindex, nofollow",
      canonical,
    };
  }

  if (requestPath === "/accept-invite") {
    return {
      title: "Activate your account | PureCharge",
      description: "Set up your PureCharge team account.",
      image: DEFAULT_IMAGE,
      robots: "noindex, nofollow",
      canonical,
    };
  }

  return {
    title: "Page not found | PureCharge Climate Systems",
    description: DEFAULT_DESCRIPTION,
    image: DEFAULT_IMAGE,
    robots: "noindex, follow",
    canonical,
  };
}

if (existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false }));
  app.get(/^(?!\/api\/).*/, async (req, res, next) => {
    if (!indexTemplate || !indexTemplate.includes("<!--seo:start-->")) {
      res.sendFile(clientIndex);
      return;
    }
    try {
      const requestPath = req.path === "/" ? "/" : req.path.replace(/\/+$/, "");
      const meta = await resolveMeta(requestPath);
      res
        .type("html")
        .send(indexTemplate.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, () => renderMeta(meta)));
    } catch (error) {
      next(error);
    }
  });
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Something went wrong on the server." });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`PureCharge API listening on http://localhost:${port}`);
  startRetentionSchedule();
});
