import "server-only";
import * as schema from "./schema";
import { BOOTSTRAP_SQL } from "./bootstrap";

/**
 * DATABASE_URL set → Neon serverless Postgres (production).
 * Not set        → embedded PGlite in ./.data (zero-config local dev).
 */

const g = globalThis;

async function create() {
  const url = process.env.DATABASE_URL;
  let db;
  let exec;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    const sql = neon(url);
    db = drizzle(sql, { schema });
    exec = (s) => sql.query(s);
  } else {
    // A serverless host has no persistent disk: refuse to start rather than
    // silently writing shop data to a folder that disappears.
    if (process.env.VERCEL) {
      throw new Error("DATABASE_URL is not set. Add your Neon connection string to the environment variables.");
    }
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
    const { mkdirSync } = await import("node:fs");
    mkdirSync(dir, { recursive: true });
    const client = new PGlite(dir);
    db = drizzle(client, { schema });
    exec = (s) => client.exec(s);
  }
  for (const stmt of BOOTSTRAP_SQL) await exec(stmt);
  return db;
}

export function getDb() {
  if (!g.__pfdb)
    g.__pfdb = create().catch((e) => {
      g.__pfdb = undefined;
      throw e;
    });
  return g.__pfdb;
}

export { schema };
