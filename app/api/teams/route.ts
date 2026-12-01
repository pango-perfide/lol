import { NextResponse } from "next/server";
import { db } from "../../../lib/db";
import { getSessionEmail } from "../../../lib/session";

export async function POST(request: Request) {
  const ownerEmail = getSessionEmail(request);
  if (!ownerEmail) return NextResponse.json({ message: "Connexion requise pour créer une équipe." }, { status: 401 });

  try {
    const body = await request.json();
    if (!body.nom || !body.description || !body.niveau || !body.objectif || !Array.isArray(body.roles) || body.roles.length === 0 || !body.horaires) {
      return NextResponse.json({ message: "Tous les champs sont obligatoires." }, { status: 400 });
    }

    try { await db.execute("ALTER TABLE teams ADD COLUMN owner_email VARCHAR(255) NULL"); } catch {}
    await db.execute(
      `INSERT INTO teams (nom, description, niveau, objectif, roles_recherches, horaires, owner_email)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [body.nom, body.description, body.niveau, body.objectif, JSON.stringify(body.roles), body.horaires, ownerEmail]
    );
    return NextResponse.json({ message: "Ton équipe a bien été enregistrée dans la base." });
  } catch (error) {
    console.error("Team creation error:", error);
    return NextResponse.json({ message: "Impossible d'enregistrer l'équipe dans la base." }, { status: 500 });
  }
}
