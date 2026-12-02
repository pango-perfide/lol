import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

function getUserId(request: Request) {
  const token = request.headers.get("cookie")?.split("league_team_hub_session=")[1]?.split(";")[0];
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  try {
    const expected = createHmac("sha256", secret).update(payload).digest("base64url");
    if (expected.length !== signature.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.sub || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return Number(data.sub);
  } catch { return null; }
}

export async function GET(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ authenticated: false }, { status: 401 });
  try {
    try { await db.execute("ALTER TABLE users ADD COLUMN pseudo VARCHAR(80) NULL"); } catch {}
    const [rows] = await db.execute("SELECT email, pseudo FROM users WHERE id = ? LIMIT 1", [userId]);
    const user = (rows as Array<{ email: string; pseudo: string | null }>)[0];
    if (!user) return NextResponse.json({ authenticated: false }, { status: 401 });
    return NextResponse.json({ authenticated: true, email: user.email, pseudo: user.pseudo || "" });
  } catch (error) {
    console.error("Session profile error:", error);
    return NextResponse.json({ message: "Impossible de charger le profil." }, { status: 500 });
  }
}
