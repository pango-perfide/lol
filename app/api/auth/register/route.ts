import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { hashPassword } from "../../../../lib/auth";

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

    if (!email || !email.includes("@") || password.length < 8) {
      return NextResponse.json(
        { message: "Utilise une adresse e-mail valide et un mot de passe d'au moins 8 caractères." },
        { status: 400 }
      );
    }

    await ensureUsersTable();

    const [existing] = await db.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if ((existing as Array<{ id: number }>).length) {
      return NextResponse.json(
        { message: "Un compte existe déjà avec cette adresse e-mail." },
        { status: 409 }
      );
    }

    await db.execute(
      "INSERT INTO users (email, password_hash) VALUES (?, ?)",
      [email, hashPassword(password)]
    );

    return NextResponse.json({ message: "Compte créé. Tu peux maintenant te connecter." }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "Impossible de créer le compte." }, { status: 500 });
  }
}
