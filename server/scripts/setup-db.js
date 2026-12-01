import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { clientConfig, databaseName, databaseUrl } from "../src/db-config.js";

let connectionString;
try {
  connectionString = databaseUrl();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
const dbName = databaseName(connectionString);
if (!dbName || !/^[a-zA-Z0-9_]+$/.test(dbName)) {
  console.error("DATABASE_URL must include a simple database name, e.g. /purecharge");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, "../../database/schema.sql");
const schema = readFileSync(schemaPath, "utf8");

async function connect(config) {
  const client = new pg.Client(config);
  await client.connect();
  return client;
}

async function applySchema() {
  const client = await connect(clientConfig(connectionString));
  await client.query(schema);
  await client.end();
  console.log(`Schema applied to "${dbName}".`);
}

let target;
try {
  target = await connect(clientConfig(connectionString));
} catch (error) {
  if (error.code !== "3D000") throw error;
}

if (target) {
  await target.query(schema);
  await target.end();
  console.log(`Schema applied to existing database "${dbName}".`);
  process.exit(0);
}

console.log(`Database "${dbName}" does not exist yet; trying to create it...`);
for (const maintenance of ["postgres", "neondb"]) {
  let admin;
  try {
    admin = await connect(clientConfig(connectionString, maintenance));
  } catch {
    continue;
  }
  try {
    await admin.query(`create database "${dbName}"`);
    console.log(`Created database "${dbName}".`);
  } catch (error) {
    if (error.code === "42P04") {
      console.log(`Database "${dbName}" already exists.`);
    } else {
      console.error(`Could not create database "${dbName}": ${error.message}`);
      console.error('Create it in the Neon console (or run CREATE DATABASE) and set its name in DATABASE_URL.');
      await admin.end();
      process.exit(1);
    }
  }
  await admin.end();
  await applySchema();
  process.exit(0);
}

console.error(`Could not reach a maintenance database to create "${dbName}".`);
console.error("Create the database in the Neon console first, then point DATABASE_URL at it.");
process.exit(1);
