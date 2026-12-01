import "dotenv/config";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

export function databaseUrl() {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) {
    throw new Error("DATABASE_URL is not set. Put your Neon connection string in server/.env.");
  }
  if (/YOUR_PASSWORD|YOUR_NEON|<password>/i.test(raw)) {
    throw new Error(
      "DATABASE_URL still contains a placeholder. Paste the real Neon connection string into server/.env.",
    );
  }
  return raw;
}

export function clientConfig(connectionString = databaseUrl(), database) {
  const url = new URL(connectionString);
  if (database) url.pathname = `/${database}`;
  const config = { connectionString: url.toString() };
  if (!LOCAL_HOSTS.has(url.hostname) && !url.searchParams.has("sslmode")) {
    config.ssl = { rejectUnauthorized: true };
  }
  return config;
}

export function databaseName(connectionString = databaseUrl()) {
  return decodeURIComponent(new URL(connectionString).pathname.replace(/^\//, ""));
}
