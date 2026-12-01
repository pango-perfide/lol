import { randomBytes } from "node:crypto";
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
      last_login_at TIMESTAMP NULL
    )
  `);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ message: "Saisis ton e-mail et ton mot de passe." }, { status: 400 });
    }

    await ensureUsersTable();

    const [rows] = await db.execute(
      "SELECT id, email, password_hash FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const user = (rows as Array<{ id: number; email: string; password_hash: string }>)[0];

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ message: "E-mail ou mot de passe incorrect." }, { status: 401 });
    }

    const sessionToken = randomBytes(32).toString("hex");
    await db.execute("UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?", [user.id]);

    const response = NextResponse.json({ message: "Connexion réussie.", email: user.email });
    response.cookies.set("league_team_hub_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ message: "Impossible de vérifier la connexion." }, { status: 500 });
  }
}
