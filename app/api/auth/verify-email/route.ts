import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

async function ensureUsersTable() {
  try { await db.execute("ALTER TABLE users ADD COLUMN email_verified_at TIMESTAMP NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_token VARCHAR(128) NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_expires_at TIMESTAMP NULL"); } catch {}
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) return NextResponse.redirect(new URL("/login?verified=invalid", request.url));

  try {
    await ensureUsersTable();
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const [rows] = await db.execute(
      `SELECT id FROM users
       WHERE verification_token = ?
       AND email_verified_at IS NULL
       AND verification_expires_at > CURRENT_TIMESTAMP
       LIMIT 1`,
      [tokenHash]
    );
    const user = (rows as Array<{ id: number }>)[0];
    if (!user) return NextResponse.redirect(new URL("/login?verified=invalid", request.url));

    await db.execute(
      "UPDATE users SET email_verified_at = CURRENT_TIMESTAMP, verification_token = NULL, verification_expires_at = NULL WHERE id = ?",
      [user.id]
    );
    return NextResponse.redirect(new URL("/login?verified=success", request.url));
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.redirect(new URL("/login?verified=error", request.url));
  }
}
