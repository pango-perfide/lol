import { createHmac, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { verifyPassword } from "../../../../lib/auth";

async function ensureUsersTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      last_login_at TIMESTAMP NULL,
      email_verified_at TIMESTAMP NULL,
      verification_token VARCHAR(128) NULL,
      verification_expires_at TIMESTAMP NULL,
      last_login_at TIMESTAMP NULL
    )
  `);
  try { await db.execute("ALTER TABLE users ADD COLUMN email_verified_at TIMESTAMP NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_token VARCHAR(128) NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_expires_at TIMESTAMP NULL"); } catch {}
}

function encodeBase64Url(value: string) {
  return Buffer.from(value).toString("base64url");
}

function createSessionToken(userId: number, email: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  const payload = encodeBase64Url(JSON.stringify({ sub: userId, email, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, nonce: randomBytes(16).toString("hex") }));
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || !password) return NextResponse.json({ message: "Saisis ton e-mail et ton mot de passe." }, { status: 400 });

    await ensureUsersTable();
    const [rows] = await db.execute("SELECT id, email, password_hash, email_verified_at FROM users WHERE email = ? LIMIT 1", [email]);
    const user = (rows as Array<{ id: number; email: string; password_hash: string; email_verified_at: string | null }>)[0];
    if (!user || !verifyPassword(password, user.password_hash)) return NextResponse.json({ message: "E-mail ou mot de passe incorrect." }, { status: 401 });
    if (!user.email_verified_at) return NextResponse.json({ message: "Confirme ton adresse e-mail avant de te connecter." }, { status: 403 });

    const sessionToken = createSessionToken(user.id, user.email);
    await db.execute("UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?", [user.id]);
    const response = NextResponse.json({ message: "Connexion réussie.", email: user.email });
    response.cookies.set("league_team_hub_session", sessionToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60 * 24 * 7, path: "/" });
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ message: "Impossible de vérifier la connexion." }, { status: 500 });
  }
}
