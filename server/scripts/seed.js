import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import pg from "pg";
import { clientConfig, databaseUrl } from "../src/db-config.js";

let connectionString;
try {
  connectionString = databaseUrl();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedSql = readFileSync(path.resolve(__dirname, "../../database/seed.sql"), "utf8");

const client = new pg.Client(clientConfig(connectionString));
try {
  await client.connect();
} catch (error) {
  if (error.code === "3D000") {
    console.error("The database in DATABASE_URL does not exist yet. Run `npm run db:setup` first.");
    process.exit(1);
  }
  throw error;
}

try {
  await client.query(seedSql);
} catch (error) {
  if (error.code === "42P01") {
    console.error("Tables are missing. Run `npm run db:setup` first.");
    await client.end();
    process.exit(1);
  }
  throw error;
}
console.log("Content seeded.");

const email = process.env.ADMIN_EMAIL ?? "admin@purecharge.co.zw";
const password = process.env.ADMIN_PASSWORD ?? "";
if (!password || password === "choose-a-strong-password") {
  console.warn("ADMIN_PASSWORD is not set; skipped creating the admin account.");
} else {
  const hash = await bcrypt.hash(password, 10);
  await client.query(
    `insert into admin_users (email, password_hash) values ($1, $2)
     on conflict (email) do update set password_hash = excluded.password_hash`,
    [email, hash],
  );
  console.log(`Admin account ready: ${email}`);
}

await client.end();
