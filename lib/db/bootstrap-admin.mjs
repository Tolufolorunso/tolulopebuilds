import pg from "pg";

const { Pool } = pg;

async function main() {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("Missing DIRECT_URL or DATABASE_URL in environment.");
    process.exit(1);
  }

  const authUserId = process.env.ADMIN_AUTH_USER_ID?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const displayName = process.env.ADMIN_DISPLAY_NAME?.trim() || "Studio Owner";

  if (!authUserId || authUserId.length < 4) {
    console.error("Missing or invalid ADMIN_AUTH_USER_ID environment variable.");
    process.exit(1);
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Missing or invalid ADMIN_EMAIL environment variable.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString, max: 1 });

  try {
    const result = await pool.query(
      `INSERT INTO admin_users (auth_user_id, email, display_name, role, is_active)
       VALUES ($1, $2, $3, 'owner', true)
       ON CONFLICT (auth_user_id)
       DO UPDATE SET
         email = EXCLUDED.email,
         display_name = EXCLUDED.display_name,
         is_active = true,
         updated_at = now()
       RETURNING id, auth_user_id, email, role, is_active`,
      [authUserId, email, displayName]
    );

    const row = result.rows[0];
    console.log(
      `Owner allowlist record ready (id: ${row.id}, role: ${row.role}, active: ${row.is_active}).`
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  const code = error && typeof error === "object" && "code" in error ? error.code : "UNKNOWN";
  console.error(`Failed to bootstrap admin user (code: ${code}).`);
  process.exit(1);
});
