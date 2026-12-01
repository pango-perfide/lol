import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const type = url.searchParams.get("type") === "teams" ? "teams" : "players";
    const query = `%${(url.searchParams.get("q") || "").trim()}%`;
    const role = url.searchParams.get("role") || "";
    const niveau = url.searchParams.get("niveau") || "";

    if (type === "teams") {
      const [rows] = await db.execute(
        `SELECT id, nom, description, niveau, objectif, roles_recherches, horaires
         FROM teams
         WHERE (nom LIKE ? OR description LIKE ?)
         AND (? = '' OR niveau = ?)
         ORDER BY created_at DESC`,
        [query, query, niveau, niveau]
      );

      return NextResponse.json(rows);
    }

    const [rows] = await db.execute(
      `SELECT id, pseudo, role_principal, niveau, jours_disponibles,
              heure_debut, heure_fin, experience, description
       FROM players
       WHERE (pseudo LIKE ? OR description LIKE ? OR experience LIKE ?)
       AND (? = '' OR role_principal = ?)
       AND (? = '' OR niveau = ?)
       ORDER BY created_at DESC`,
      [query, query, query, role, role, niveau, niveau]
    );

    return NextResponse.json(rows);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { message: "Impossible de charger les résultats." },
      { status: 500 }
    );
  }
}
