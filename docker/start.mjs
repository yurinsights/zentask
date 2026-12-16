import { readFileSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const read = name => readFileSync("/keys/" + name, "utf8").trim();
const ca = read("cert.pem");
const url = "postgresql://zentask:" + read("database") + "@db:5432/zentask";
Object.assign(process.env, {
  ZENTASK_LOCAL_SETUP: "1",
  DATABASE_URL: url,
  DATABASE_CA_CERT: ca,
  BETTER_AUTH_SECRET: read("auth"),
  BETTER_AUTH_URL: "http://127.0.0.1:31370",
  NEXT_PUBLIC_APP_URL: "http://127.0.0.1:31370",
});
const sql = postgres(url, { ssl: { ca, rejectUnauthorized: true }, onnotice() {} });
try {
  await migrate(drizzle(sql), { migrationsFolder: "drizzle" });
} finally {
  await sql.end();
}
process.argv = [process.execPath, "next", "start", "-H", "0.0.0.0", "-p", "3000"];
await import("next/dist/bin/next");
