import { query } from "./db.js";

/** Whitelisted CMS resources. Keys are the URL segment used by /api/admin/:resource. */
export const resources = {
  services: {
    table: "services",
    idColumn: "id",
    columns: {
      number: "text",
      label: "text",
      title: "text",
      description: "text",
      detail: "text",
      image_url: "text",
      icon: "text",
      sort_order: "int",
      active: "bool",
    },
  },
  brands: {
    table: "brands",
    idColumn: "id",
    columns: {
      name: "text",
      label: "text",
      description: "text",
      badge: "text",
      icon_text: "text",
      sort_order: "int",
      active: "bool",
    },
  },
  equipment: {
    table: "equipment",
    idColumn: "id",
    columns: {
      capacity: "text",
      price: "int",
      room: "text",
      features: "text[]",
      popular: "bool",
      sort_order: "int",
      active: "bool",
    },
  },
  gallery: {
    table: "gallery",
    idColumn: "id",
    columns: {
      location: "text",
      unit: "text",
      image_url: "text",
      alt: "text",
      sort_order: "int",
      active: "bool",
    },
  },
  testimonials: {
    table: "testimonials",
    idColumn: "id",
    columns: {
      quote: "text",
      initials: "text",
      name: "text",
      area: "text",
      sort_order: "int",
      active: "bool",
    },
  },
  "trust-reasons": {
    table: "trust_reasons",
    idColumn: "id",
    columns: {
      title: "text",
      description: "text",
      icon: "text",
      sort_order: "int",
      active: "bool",
    },
  },
  "page-headers": {
    table: "page_headers",
    idColumn: "path",
    columns: {
      path: "text",
      eyebrow: "text",
      title: "text",
      text: "text",
    },
  },
};

function coerce(value, type) {
  if (value === null || value === undefined) return null;
  switch (type) {
    case "int": {
      const n = Number(value);
      return Number.isFinite(n) ? Math.trunc(n) : 0;
    }
    case "bool":
      return value === true || value === "true" || value === "on" || value === 1;
    case "text[]":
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

function pickColumns(def, body) {
  const names = [];
  const values = [];
  for (const [name, type] of Object.entries(def.columns)) {
    if (name === def.idColumn && def.idColumn !== "path") continue;
    if (!(name in body)) continue;
    names.push(name);
    values.push(coerce(body[name], type));
  }
  return { names, values };
}

export async function listResource(name) {
  const def = resources[name];
  if (!def) throw new Error(`Unknown resource: ${name}`);
  const order = def.columns.sort_order ? "sort_order, " : "";
  const { rows } = await query(`select * from ${def.table} order by ${order}${def.idColumn}`);
  return rows;
}

export async function createResource(name, body) {
  const def = resources[name];
  if (!def) throw new Error(`Unknown resource: ${name}`);
  const { names, values } = pickColumns(def, body);
  if (names.length === 0) throw new Error("No valid fields supplied.");
  const placeholders = names.map((_, i) => `$${i + 1}`).join(", ");
  const { rows } = await query(
    `insert into ${def.table} (${names.join(", ")}) values (${placeholders}) returning *`,
    values,
  );
  return rows[0];
}

export async function updateResource(name, id, body) {
  const def = resources[name];
  if (!def) throw new Error(`Unknown resource: ${name}`);
  const { names, values } = pickColumns(def, body);
  if (names.length === 0) throw new Error("No valid fields supplied.");
  const assignments = names.map((n, i) => `${n} = $${i + 1}`).join(", ");
  const { rows } = await query(
    `update ${def.table} set ${assignments} where ${def.idColumn} = $${names.length + 1} returning *`,
    [...values, def.idColumn === "id" ? Number(id) : id],
  );
  return rows[0] ?? null;
}

export async function deleteResource(name, id) {
  const def = resources[name];
  if (!def) throw new Error(`Unknown resource: ${name}`);
  await query(`delete from ${def.table} where ${def.idColumn} = $1`, [
    def.idColumn === "id" ? Number(id) : id,
  ]);
}
