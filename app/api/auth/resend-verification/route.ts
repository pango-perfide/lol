import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { sendVerificationEmail } from "../../../../lib/email";

const PUBLIC_SITE_URL = "https://galactic-floralwhite-porcupine-48.hostingersite.com";

async function ensureUsersTable() {
  try { await db.execute("ALTER TABLE users ADD COLUMN email_verified_at TIMESTAMP NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_token VARCHAR(128) NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_expires_at TIMESTAMP NULL"); } catch {}
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json({ message: "Saisis une adresse e-mail valide." }, { status: 400 });
    }
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return NextResponse.json({ message: "L'envoi des e-mails de confirmation n'est pas configuré." }, { status: 503 });
    }

    await ensureUsersTable();
    const [rows] = await db.execute(
      "SELECT id, email, email_verified_at FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const user = (rows as Array<{ id: number; email: string; email_verified_at: string | null }>)[0];

    if (!user) {
      return NextResponse.json({ message: "Si un compte correspond à cette adresse, un nouveau lien sera envoyé." });
    }
    if (user.email_verified_at) {
      return NextResponse.json({ message: "Cette adresse e-mail est déjà confirmée." }, { status: 400 });
    }

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    await db.execute(
      "UPDATE users SET verification_token = ?, verification_expires_at = DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 24 HOUR) WHERE id = ?",
      [tokenHash, user.id]
    );

    await sendVerificationEmail(user.email, rawToken, PUBLIC_SITE_URL);
    return NextResponse.json({ message: "Un nouveau lien de confirmation a été envoyé." });
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json({ message: "Impossible d'envoyer un nouveau lien de confirmation." }, { status: 500 });
  }
}
