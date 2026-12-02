import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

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

export async function POST(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ message: "Connecte-toi pour enregistrer ton profil." }, { status: 401 });
  try {
    const body = await request.json();
    const pseudo = body.pseudo === undefined ? undefined : String(body.pseudo || "").trim();
    const riotId = body.riotId === undefined ? undefined : String(body.riotId || "").trim();
    const riotRegion = body.riotRegion === undefined ? undefined : String(body.riotRegion || "").trim();
    if (pseudo !== undefined && (pseudo.length < 2 || pseudo.length > 32)) return NextResponse.json({ message: "Le pseudo doit contenir entre 2 et 32 caractères." }, { status: 400 });
    if (riotId !== undefined && (riotId.length < 3 || riotId.length > 80 || !riotId.includes("#"))) return NextResponse.json({ message: "Le Riot ID doit utiliser le format Pseudo#TAG." }, { status: 400 });
    try { await db.execute("ALTER TABLE users ADD COLUMN pseudo VARCHAR(80) NULL"); } catch {}
    try { await db.execute("ALTER TABLE users ADD COLUMN riot_id VARCHAR(120) NULL"); } catch {}
    try { await db.execute("ALTER TABLE users ADD COLUMN riot_region VARCHAR(20) NULL"); } catch {}
    const updates: string[] = []; const values: string[] = [];
    if (pseudo !== undefined) { updates.push("pseudo = ?"); values.push(pseudo); }
    if (riotId !== undefined) { updates.push("riot_id = ?"); values.push(riotId); }
    if (riotRegion !== undefined) { updates.push("riot_region = ?"); values.push(riotRegion); }
    if (updates.length) { values.push(String(userId)); await db.execute(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`, values); }
    return NextResponse.json({ message: "Profil enregistré.", pseudo, riotId, riotRegion });
  } catch (error) {
    console.error("Profile save error:", error);
    return NextResponse.json({ message: "Impossible d'enregistrer le profil." }, { status: 500 });
  }
}
