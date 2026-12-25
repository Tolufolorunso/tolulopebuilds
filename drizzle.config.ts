import { defineConfig } from "drizzle-kit";

const migrationUrl = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();

if (!migrationUrl) {
  throw new Error(
    "Missing DIRECT_URL or DATABASE_URL. Run Drizzle Kit with --env-file=.env.local."
  );
}

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: migrationUrl,
  },
  strict: true,
  verbose: true,
});
