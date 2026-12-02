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
  if (!userId) return NextResponse.json({ message: "Connecte-toi pour enregistrer ton pseudo." }, { status: 401 });
  try {
    const body = await request.json();
    const pseudo = String(body.pseudo || "").trim();
    if (pseudo.length < 2 || pseudo.length > 32) return NextResponse.json({ message: "Le pseudo doit contenir entre 2 et 32 caractères." }, { status: 400 });
    try { await db.execute("ALTER TABLE users ADD COLUMN pseudo VARCHAR(80) NULL"); } catch {}
    await db.execute("UPDATE users SET pseudo = ? WHERE id = ?", [pseudo, userId]);
    return NextResponse.json({ message: "Pseudo enregistré.", pseudo });
  } catch (error) {
    console.error("Profile save error:", error);
    return NextResponse.json({ message: "Impossible d'enregistrer le pseudo." }, { status: 500 });
  }
}
