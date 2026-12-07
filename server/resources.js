import { prisma } from "./db.js";
import { slugify } from "./slug.js";

/**
 * Whitelisted CMS resources. Keys are the URL segment used by
 * /api/admin/:resource; `model` is the Prisma delegate name.
 */
export const resources = {
  services: {
    model: "service",
    idField: "id",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: {
      number: "string",
      label: "string",
      title: "string",
      description: "string",
      detail: "string",
      imageUrl: "string",
      icon: "string",
      sortOrder: "number",
      active: "boolean",
    },
  },
  brands: {
    model: "brand",
    idField: "id",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: {
      name: "string",
      label: "string",
      description: "string",
      badge: "string",
      iconText: "string",
      sortOrder: "number",
      active: "boolean",
    },
  },
  equipment: {
    model: "acUnit",
    idField: "id",
    orderBy: [{ sortOrder: "asc" }, { btuRating: "asc" }],
    fields: {
      modelName: "string",
      brand: "string",
      btuRating: "number",
      priceUsd: "number",
      installationFee: "number",
      isInverter: "boolean",
      isAvailable: "boolean",
      description: "string",
      arModelUrl: "string",
      imageUrl: "string",
      features: "string[]",
      popular: "boolean",
      sortOrder: "number",
    },
  },
  gallery: {
    model: "projectPortfolio",
    idField: "id",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: {
      title: "string",
      description: "string",
      suburb: "string",
      serviceType: "enum",
      mediaUrl: "string",
      alt: "string",
      isVideo: "boolean",
      sortOrder: "number",
      active: "boolean",
    },
  },
  testimonials: {
    model: "testimonial",
    idField: "id",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: {
      quote: "string",
      initials: "string",
      name: "string",
      area: "string",
      sortOrder: "number",
      active: "boolean",
    },
  },
  "trust-reasons": {
    model: "trustReason",
    idField: "id",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: {
      title: "string",
      description: "string",
      icon: "string",
      sortOrder: "number",
      active: "boolean",
    },
  },
  "page-headers": {
    model: "pageHeader",
    idField: "path",
    orderBy: [{ path: "asc" }],
    fields: {
      path: "string",
      eyebrow: "string",
      title: "string",
      text: "string",
    },
  },
  faqs: {
    model: "faq",
    idField: "id",
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    fields: {
      question: "string",
      answer: "string",
      category: "string",
      sortOrder: "number",
      active: "boolean",
    },
  },
  "blog-posts": {
    model: "blogPost",
    idField: "id",
    orderBy: [{ createdAt: "desc" }],
    slugFrom: "title",
    fields: {
      slug: "string",
      title: "string",
      excerpt: "string",
      content: "string",
      coverImageUrl: "string",
      videoUrl: "string",
      category: "string",
      tags: "string[]",
      author: "string",
      seoTitle: "string",
      seoDescription: "string",
      published: "boolean",
    },
  },
};

function coerce(value, type) {
  if (value === null || value === undefined) return null;
  switch (type) {
    case "number": {
      const n = Number(value);
      return Number.isFinite(n) ? n : 0;
    }
    case "boolean":
      return value === true || value === "true" || value === "on" || value === 1;
    case "string[]":
      if (Array.isArray(value)) return value.map(String).filter((v) => v.trim() !== "");
      if (typeof value === "string") {
        return value
          .split(/\r?\n|,\s*/)
          .map((v) => v.trim())
          .filter(Boolean);
      }
      return [];
    default:
      return String(value);
  }
}

function getDef(name) {
  const def = resources[name];
  if (!def) throw new Error(`Unknown resource: ${name}`);
  return def;
}

function pickData(def, body, includeId) {
  const data = {};
  for (const [name, type] of Object.entries(def.fields)) {
    if (!includeId && name === def.idField) continue;
    if (!(name in body)) continue;
    const value = coerce(body[name], type);
    if (value !== null) data[name] = value;
  }
  return data;
}

export async function listResource(name) {
  const def = getDef(name);
  return prisma[def.model].findMany({ orderBy: def.orderBy });
}

function deriveSlug(def, data) {
  const source = data[def.slugFrom];
  if (source && String(source).trim()) data.slug = slugify(source);
  return data;
}

export async function createResource(name, body) {
  const def = getDef(name);
  const data = pickData(def, body, true);
  if (def.slugFrom) deriveSlug(def, data);
  if (Object.keys(data).length === 0) throw new Error("No valid fields supplied.");
  return prisma[def.model].create({ data });
}

export async function updateResource(name, id, body) {
  const def = getDef(name);
  const data = pickData(def, body, false);
  if (def.slugFrom) deriveSlug(def, data);
  if (Object.keys(data).length === 0) throw new Error("No valid fields supplied.");
  try {
    return await prisma[def.model].update({ where: { [def.idField]: id }, data });
  } catch (error) {
    if (error.code === "P2025") return null;
    throw error;
  }
}

export async function deleteResource(name, id) {
  const def = getDef(name);
  try {
    await prisma[def.model].delete({ where: { [def.idField]: id } });
  } catch (error) {
    if (error.code !== "P2025") throw error;
  }
}
