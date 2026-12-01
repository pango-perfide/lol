import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

export async function GET() {
  try {
    const [rows] = await db.execute(`
      SELECT
        applications.id,
        applications.message,
        applications.status,
        applications.created_at,
        players.pseudo,
        players.role_principal,
        players.niveau,
        recruitment_posts.role_recherche,
        teams.nom AS equipe
      FROM applications
      INNER JOIN players ON players.id = applications.player_id
      INNER JOIN recruitment_posts ON recruitment_posts.id = applications.recruitment_post_id
      INNER JOIN teams ON teams.id = recruitment_posts.team_id
      ORDER BY applications.created_at DESC
    `);

    return NextResponse.json(rows);
  } catch (error) {
    console.error("Application list error:", error);
    return NextResponse.json(
      { message: "Impossible de charger les candidatures." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const applicationId = Number(body.id);
    const status = body.status;

    if (!applicationId || !["accepted", "rejected"].includes(status)) {
      return NextResponse.json(
        { message: "Action de candidature invalide." },
        { status: 400 }
      );
    }

    await db.execute(
      "UPDATE applications SET status = ? WHERE id = ?",
      [status, applicationId]
    );

    return NextResponse.json({ message: "La candidature a été mise à jour." });
  } catch (error) {
    console.error("Application update error:", error);
    return NextResponse.json(
      { message: "Impossible de mettre à jour la candidature." },
      { status: 500 }
    );
  }
}
