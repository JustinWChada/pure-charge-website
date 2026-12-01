import pg from "pg";
import { clientConfig, databaseUrl } from "./db-config.js";

let config;
try {
  config = clientConfig(databaseUrl());
} catch (error) {
  console.error(`Database configuration error: ${error.message}`);
  process.exit(1);
}

export const pool = new pg.Pool({
  ...config,
  max: 5,
  idleTimeoutMillis: 30_000,
});

export async function query(text, values = []) {
  return pool.query(text, values);
}
