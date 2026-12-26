import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { extractDatabaseErrorCode } from "./errors";
import * as schema from "./schema";

if (typeof window !== "undefined") {
  throw new Error("lib/db must only be imported in server-side code.");
}

type AppDatabase = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  tolulopebuildsPgPool?: Pool;
  tolulopebuildsDrizzleDb?: AppDatabase;
};

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const pool = new Pool({
    connectionString,
    // Keep pool small for serverless/Netlify functions and dev hot reloads against Supabase Postgres.
    max: 5,
  });

  // Prevent idle disconnects (for example database pauses or pooler resets) from crashing the process.
  pool.on("error", (error) => {
    const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
    console.error(`[db] idle pool error (code: ${code})`);
  });

  return pool;
}

export function getDbPool(): Pool {
  if (!globalForDb.tolulopebuildsPgPool) {
    globalForDb.tolulopebuildsPgPool = createPool();
  }
  return globalForDb.tolulopebuildsPgPool;
}

export function getDb(): AppDatabase {
  if (!globalForDb.tolulopebuildsDrizzleDb) {
    globalForDb.tolulopebuildsDrizzleDb = drizzle(getDbPool(), { schema });
  }
  return globalForDb.tolulopebuildsDrizzleDb;
}
