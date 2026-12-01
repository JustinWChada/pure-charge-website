import pg from "pg";
import { clientConfig, databaseName, databaseUrl } from "../src/db-config.js";

let connectionString;
try {
  connectionString = databaseUrl();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const client = new pg.Client(clientConfig(connectionString));

try {
  await client.connect();
} catch (error) {
  console.error(`Connection failed: ${error.message}`);
  process.exit(1);
}

const info = await client.query("select current_database() as db, version() as version");
console.log(`Connected to "${info.rows[0].db}" (${databaseName(connectionString)}).`);
console.log(info.rows[0].version.split(" on ")[0]);

try {
  const tables = await client.query(
    `select relname, n_live_tup as rows
       from pg_stat_user_tables
      where schemaname = 'public'
      order by relname`,
  );
  if (tables.rowCount === 0) {
    console.log("No tables yet. Run `npm run db:setup`.");
  } else {
    for (const row of tables.rows) console.log(`${row.relname}: ${row.rows} rows`);
  }
} catch (error) {
  console.error(`Could not list tables: ${error.message}`);
}

await client.end();
