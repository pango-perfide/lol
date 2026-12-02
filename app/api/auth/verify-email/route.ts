import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

const PUBLIC_SITE_URL = "https://galactic-floralwhite-porcupine-48.hostingersite.com";

async function ensureUsersTable() {
  try { await db.execute("ALTER TABLE users ADD COLUMN email_verified_at TIMESTAMP NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_token VARCHAR(128) NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_expires_at TIMESTAMP NULL"); } catch {}
}

async function verifyToken(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) return false;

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
  if (!user) return false;

  await db.execute(
    "UPDATE users SET email_verified_at = CURRENT_TIMESTAMP, verification_token = NULL, verification_expires_at = NULL WHERE id = ?",
    [user.id]
  );
  return true;
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) return NextResponse.redirect(new URL("/login?verified=invalid", PUBLIC_SITE_URL));
  return NextResponse.redirect(new URL(`/verify-email?token=${encodeURIComponent(token)}`, PUBLIC_SITE_URL));
}

export async function POST(request: Request) {
  try {
    const verified = await verifyToken(request);
    if (!verified) return NextResponse.json({ message: "Ce lien est invalide ou expiré." }, { status: 400 });
    return NextResponse.json({ message: "Adresse confirmée." });
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json({ message: "Impossible de confirmer cette adresse." }, { status: 500 });
  }
}
