import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

type Row = Record<string, unknown>;

function text(value: unknown) {
  return String(value ?? "").toLowerCase();
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const type = url.searchParams.get("type") === "teams" ? "teams" : "players";
    const query = text(url.searchParams.get("q")).trim();
    const role = text(url.searchParams.get("role")).trim();
    const niveau = text(url.searchParams.get("niveau")).trim();

    const table = type === "teams" ? "teams" : "players";
    const [rawRows] = await db.execute(`SELECT * FROM ${table}`);
    const rows = rawRows as Row[];

    if (type === "teams") {
      const filtered = rows.filter((team) => {
        const searchable = [team.nom, team.description, team.objectif].map(text).join(" ");
        return (!query || searchable.includes(query)) && (!niveau || text(team.niveau) === niveau);
      });
      return NextResponse.json(filtered.sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0)));
    }

    const filtered = rows.filter((player) => {
      return (!query || text(player.pseudo).includes(query))
        && (!role || text(player.role_principal) === role)
        && (!niveau || text(player.niveau) === niveau);
    });
    return NextResponse.json(filtered.sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0)));
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ message: "Impossible de charger les résultats." }, { status: 500 });
  }
}
