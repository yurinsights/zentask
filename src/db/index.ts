import "dotenv/config"

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema"
import * as relations from "./relations"

const caCert = process.env.DATABASE_CA_CERT;

const client = postgres(process.env.DATABASE_URL!, {
  ssl: caCert ? { rejectUnauthorized: true, ca: caCert } : { rejectUnauthorized: true },
});

export const db = drizzle(client, {
  schema: {
    ...schema,
    ...relations,
  },
});