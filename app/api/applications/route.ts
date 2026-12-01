import { NextResponse } from "next/server";
import { db } from "../../../lib/db";
import { getSessionEmail } from "../../../lib/session";

async function ensureTables() {
  try { await db.execute("ALTER TABLE teams ADD COLUMN owner_email VARCHAR(255) NULL"); } catch {}
  try { await db.execute("ALTER TABLE applications ADD COLUMN applicant_email VARCHAR(255) NULL"); } catch {}
  await db.execute(`CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipient_email VARCHAR(255) NOT NULL,
    message VARCHAR(500) NOT NULL,
    kind VARCHAR(50) NOT NULL DEFAULT 'application',
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notifications_recipient (recipient_email)
  )`);
}

export async function POST(request: Request) {
  const applicantEmail = getSessionEmail(request);
  if (!applicantEmail) return NextResponse.json({ message: "Connexion requise pour envoyer une candidature." }, { status: 401 });

  try {
    const body = await request.json();
    const postId = Number(body.recruitment_post_id);
    if (!postId || !body.pseudo || !body.role || !body.niveau || !body.message) {
      return NextResponse.json({ message: "Tous les champs sont obligatoires." }, { status: 400 });
    }

    await ensureTables();
    const [posts] = await db.execute("SELECT team_id FROM recruitment_posts WHERE id = ? LIMIT 1", [postId]);
    const post = (posts as Array<{ team_id: number }>)[0];
    if (!post) return NextResponse.json({ message: "Cette annonce n'existe pas encore." }, { status: 404 });

    const [players] = await db.execute("SELECT id FROM players WHERE pseudo = ? LIMIT 1", [body.pseudo]);
    let playerId = (players as Array<{ id: number }>)[0]?.id;
    if (!playerId) {
      const [result] = await db.execute(
        "INSERT INTO players (pseudo, role_principal, niveau, jours_disponibles, heure_debut, heure_fin) VALUES (?, ?, ?, ?, ?, ?)",
        [body.pseudo, body.role, body.niveau, JSON.stringify([]), "00:00", "23:59"]
      );
      playerId = (result as { insertId: number }).insertId;
    }

    await db.execute(
      "INSERT INTO applications (recruitment_post_id, player_id, message, status, applicant_email) VALUES (?, ?, ?, 'pending', ?)",
      [postId, playerId, body.message, applicantEmail]
    );

    const [teams] = await db.execute("SELECT nom, owner_email FROM teams WHERE id = ? LIMIT 1", [post.team_id]);
    const team = (teams as Array<{ nom: string; owner_email: string | null }>)[0];
    if (team?.owner_email && team.owner_email !== applicantEmail) {
      await db.execute("INSERT INTO notifications (recipient_email, message, kind) VALUES (?, ?, 'application')", [team.owner_email, `Nouvelle candidature reçue pour ${team.nom}.`]);
    }

    return NextResponse.json({ message: "Ta candidature a bien été envoyée." });
  } catch (error) {
    console.error("Application creation error:", error);
    return NextResponse.json({ message: "Impossible d'enregistrer la candidature." }, { status: 500 });
  }
}
