import { NextResponse } from "next/server";
import { db } from "../../../lib/db";
import { getSessionEmail } from "../../../lib/session";

async function ensureNotificationsTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      recipient_email VARCHAR(255) NOT NULL,
      message VARCHAR(500) NOT NULL,
      kind VARCHAR(50) NOT NULL DEFAULT 'application',
      read_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_notifications_recipient (recipient_email)
    )
  `);
}

export async function GET(request: Request) {
  const email = getSessionEmail(request);
  if (!email) return NextResponse.json({ message: "Connexion requise." }, { status: 401 });

  try {
    await ensureNotificationsTable();
    const [rows] = await db.execute(
      `SELECT id, message, kind, read_at, created_at
       FROM notifications
       WHERE recipient_email = ?
       ORDER BY created_at DESC
       LIMIT 30`,
      [email]
    );
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Notification list error:", error);
    return NextResponse.json({ message: "Impossible de charger les notifications." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const email = getSessionEmail(request);
  if (!email) return NextResponse.json({ message: "Connexion requise." }, { status: 401 });

  try {
    const body = await request.json();
    const id = Number(body.id);
    await ensureNotificationsTable();
    await db.execute(
      "UPDATE notifications SET read_at = CURRENT_TIMESTAMP WHERE id = ? AND recipient_email = ?",
      [id, email]
    );
    return NextResponse.json({ message: "Notification lue." });
  } catch (error) {
    console.error("Notification update error:", error);
    return NextResponse.json({ message: "Impossible de mettre la notification à jour." }, { status: 500 });
  }
}
