import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

async function ensureTables() {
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

export async function GET() {
  try {
    const [rows] = await db.execute(`
      SELECT applications.id, applications.message, applications.status, applications.created_at,
             players.pseudo, players.role_principal, players.niveau,
             recruitment_posts.roles_recherche, teams.nom AS equipe
      FROM applications
      INNER JOIN players ON players.id = applications.player_id
      INNER JOIN recruitment_posts ON recruitment_posts.id = applications.recruitment_post_id
      INNER JOIN teams ON teams.id = recruitment_posts.team_id
      ORDER BY applications.created_at DESC
    `);
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Application list error:", error);
    return NextResponse.json({ message: "Impossible de charger les candidatures." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const applicationId = Number(body.id);
    const status = body.status;
    if (!applicationId || !["accepted", "rejected"].includes(status)) {
      return NextResponse.json({ message: "Action de candidature invalide." }, { status: 400 });
    }

    await ensureTables();
    const [rows] = await db.execute("SELECT applicant_email FROM applications WHERE id = ? LIMIT 1", [applicationId]);
    const application = (rows as Array<{ applicant_email: string | null }>)[0];
    await db.execute("UPDATE applications SET status = ? WHERE id = ?", [status, applicationId]);

    if (application?.applicant_email) {
      const message = status === "accepted" ? "Ta candidature a été acceptée." : "Ta candidature a été refusée.";
      await db.execute("INSERT INTO notifications (recipient_email, message, kind) VALUES (?, ?, 'application')", [application.applicant_email, message]);
    }

    return NextResponse.json({ message: "La candidature a été mise à jour." });
  } catch (error) {
    console.error("Application update error:", error);
    return NextResponse.json({ message: "Impossible de mettre à jour la candidature." }, { status: 500 });
  }
}
