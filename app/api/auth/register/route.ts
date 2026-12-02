import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { hashPassword } from "../../../../lib/auth";
import { sendVerificationEmail } from "../../../../lib/email";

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
      verification_expires_at TIMESTAMP NULL
    )
  `);
  try { await db.execute("ALTER TABLE users ADD COLUMN email_verified_at TIMESTAMP NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_token VARCHAR(128) NULL"); } catch {}
  try { await db.execute("ALTER TABLE users ADD COLUMN verification_expires_at TIMESTAMP NULL"); } catch {}
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !email.includes("@") || !email.includes(".") || password.length < 8) {
      return NextResponse.json({ message: "Utilise une adresse e-mail valide et un mot de passe d'au moins 8 caractères." }, { status: 400 });
    }
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return NextResponse.json({ message: "L'envoi des e-mails de confirmation n'est pas encore configuré." }, { status: 503 });
    }

    await ensureUsersTable();
    const [existing] = await db.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if ((existing as Array<{ id: number }>).length) {
      return NextResponse.json({ message: "Un compte existe déjà avec cette adresse e-mail." }, { status: 409 });
    }

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const [result] = await db.execute(
      "INSERT INTO users (email, password_hash, verification_token, verification_expires_at) VALUES (?, ?, ?, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 24 HOUR))",
      [email, hashPassword(password), tokenHash]
    );

    try {
      const publicOrigin = process.env.PUBLIC_SITE_URL || "https://galactic-floralwhite-porcupine-48.hostingersite.com";
      await sendVerificationEmail(email, rawToken, publicOrigin);
    } catch (emailError) {
      await db.execute("DELETE FROM users WHERE id = ?", [(result as { insertId: number }).insertId]);
      throw emailError;
    }

    return NextResponse.json({ message: "Compte créé. Vérifie ta boîte e-mail et clique sur le lien de confirmation." }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "Impossible d'envoyer l'e-mail de confirmation." }, { status: 500 });
  }
}
