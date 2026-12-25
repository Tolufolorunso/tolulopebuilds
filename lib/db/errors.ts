const UNAVAILABLE_CODES = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "ECONNRESET",
  "EHOSTUNREACH",
  "57P03", // cannot_connect_now (starting up or shutting down)
  "57P01", // admin_shutdown
  "08006", // connection_failure
  "08001", // sqlclient_unable_to_establish_sqlconnection
  "08004", // sqlserver_rejected_establishment_of_sqlconnection
]);

export function extractDatabaseErrorCode(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const record = error as { code?: unknown; cause?: unknown };
  if (typeof record.code === "string") return record.code;
  if (record.cause) return extractDatabaseErrorCode(record.cause);
  return null;
}

/**
 * Classifies transient connection/sleep/outage errors from pg or Drizzle
 * without exposing raw SQL messages or connection strings to callers.
 */
export function isDatabaseUnavailableError(error: unknown): boolean {
  const code = extractDatabaseErrorCode(error);
  return code !== null && UNAVAILABLE_CODES.has(code);
}

export const DATABASE_UNAVAILABLE_MESSAGE =
  "We couldn't reach the service right now. Please try again shortly.";

export class DatabaseUnavailableError extends Error {
  constructor() {
    super(DATABASE_UNAVAILABLE_MESSAGE);
    this.name = "DatabaseUnavailableError";
  }
}
