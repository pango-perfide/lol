import { NextResponse } from "next/server";

const regionalRouting: Record<string, string> = { euw1: "europe", eun1: "europe", tr1: "europe", ru: "europe", na1: "americas", br1: "americas", la1: "americas", la2: "americas", oc1: "americas", kr: "asia", jp1: "asia", ph2: "sea", sg2: "sea", th2: "sea", tw2: "sea", vn2: "sea" };

export async function POST(request: Request) {
  const apiKey = process.env.RIOT_API_KEY;
  if (!apiKey) return NextResponse.json({ message: "L’API Riot n’est pas encore configurée sur le serveur." }, { status: 503 });
  try {
    const { riotId, region } = await request.json();
    const [gameName, tagLine] = String(riotId || "").trim().split("#");
    const platform = String(region || "euw1");
    const regional = regionalRouting[platform];
    if (!gameName || !tagLine || !regional) return NextResponse.json({ message: "Riot ID ou région invalide." }, { status: 400 });
    const headers = { "X-Riot-Token": apiKey };
    const accountResponse = await fetch(`https://${regional}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`, { headers, cache: "no-store" });
    if (!accountResponse.ok) return NextResponse.json({ message: accountResponse.status === 404 ? "Joueur Riot introuvable." : "Riot n’a pas accepté la demande." }, { status: accountResponse.status === 404 ? 404 : 502 });
    const account = await accountResponse.json();
    const summonerResponse = await fetch(`https://${platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(account.puuid)}`, { headers, cache: "no-store" });
    if (!summonerResponse.ok) return NextResponse.json({ message: "Impossible de récupérer le profil League of Legends." }, { status: 502 });
    const summoner = await summonerResponse.json();
    const rankedResponse = await fetch(`https://${platform}.api.riotgames.com/lol/league/v4/entries/by-summoner/${encodeURIComponent(summoner.id)}`, { headers, cache: "no-store" });
    const ranked = rankedResponse.ok ? await rankedResponse.json() : [];
    return NextResponse.json({ account: { gameName: account.gameName, tagLine: account.tagLine }, summoner: { summonerLevel: summoner.summonerLevel }, ranked });
  } catch (error) {
    console.error("Riot stats error:", error);
    return NextResponse.json({ message: "Impossible de contacter l’API Riot." }, { status: 502 });
  }
}
