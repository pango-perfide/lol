"use client";

import { useEffect, useState } from "react";

type Region = { value: string; label: string };
const regions: Region[] = [
  { value: "euw1", label: "Europe West (EUW)" },
  { value: "eun1", label: "Europe Nordic & East (EUNE)" },
  { value: "na1", label: "North America (NA)" },
  { value: "br1", label: "Brazil (BR)" },
  { value: "kr", label: "Korea (KR)" },
  { value: "jp1", label: "Japan (JP)" },
];

type Stats = { account?: { gameName: string; tagLine: string }; summoner?: { summonerLevel: number }; ranked?: Array<{ queueType: string; tier: string; rank: string; leaguePoints: number; wins: number; losses: number }> };

export default function RiotAccountCard() {
  const [riotId, setRiotId] = useState("");
  const [region, setRegion] = useState("euw1");
  const [stats, setStats] = useState<Stats | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("leagueTeamHubPlayerProfile");
      if (!raw) return;
      const profile = JSON.parse(raw) as { riotId?: string; riotRegion?: string };
      setRiotId(profile.riotId || "");
      setRegion(profile.riotRegion || "euw1");
    } catch {}
  }, []);

  async function connectRiot(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = riotId.trim();
    if (!value.includes("#")) { setMessage("Utilise le format Riot ID : Pseudo#TAG."); return; }
    setLoading(true); setMessage(""); setStats(null);
    try {
      const raw = localStorage.getItem("leagueTeamHubPlayerProfile");
      const profile = raw ? JSON.parse(raw) : {};
      localStorage.setItem("leagueTeamHubPlayerProfile", JSON.stringify({ ...profile, riotId: value, riotRegion: region }));
      await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ riotId: value, riotRegion: region }) });
      const response = await fetch("/api/riot/stats", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ riotId: value, region }) });
      const result = await response.json();
      if (!response.ok) { setMessage(result.message || "Impossible de récupérer les statistiques Riot."); return; }
      setStats(result); setMessage("Compte Riot connecté.");
    } catch { setMessage("Impossible de joindre l’API Riot."); }
    finally { setLoading(false); }
  }

  return <section style={cardStyle}>
    <p style={eyebrowStyle}>🎮 RIOT GAMES</p>
    <h2 style={{ margin: "0 0 8px" }}>Connecter tes statistiques LoL</h2>
    <p style={mutedStyle}>Aucun mot de passe Riot n’est demandé.</p>
    <form onSubmit={connectRiot} style={formStyle}>
      <label>Riot ID<input value={riotId} onChange={(event) => setRiotId(event.target.value)} placeholder="Pseudo#TAG" required style={inputStyle} /></label>
      <label>Région<select value={region} onChange={(event) => setRegion(event.target.value)} style={inputStyle}>{regions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      <button type="submit" disabled={loading} style={buttonStyle}>{loading ? "Connexion..." : "Connecter mon Riot ID"}</button>
    </form>
    {message && <p style={messageStyle}>{message}</p>}
    {stats?.account && <div style={statsStyle}><strong>{stats.account.gameName}#{stats.account.tagLine}</strong>{stats.summoner && <span>Niveau {stats.summoner.summonerLevel}</span>}{stats.ranked?.filter((item) => item.queueType === "RANKED_SOLO_5x5").map((item) => <span key={item.queueType}>{item.tier} {item.rank} · {item.leaguePoints} LP · {item.wins}V / {item.losses}D</span>)}</div>}
  </section>;
}

const cardStyle = { marginTop: "24px", padding: "24px", borderRadius: "16px", background: "rgba(18, 16, 32, .94)", border: "1px solid #51466f" };
const formStyle = { display: "grid", gap: "14px", marginTop: "16px" };
const inputStyle = { display: "block", width: "100%", marginTop: "7px", padding: "12px", boxSizing: "border-box" as const, border: "1px solid #40395d", borderRadius: "8px", background: "#121020", color: "white" };
const buttonStyle = { padding: "12px 16px", border: 0, borderRadius: "8px", background: "#8d62f5", color: "white", fontWeight: "bold", cursor: "pointer" };
const eyebrowStyle = { color: "#a98cff", fontWeight: "bold", letterSpacing: "2px" };
const mutedStyle = { color: "#bdb7cf", lineHeight: 1.5 };
const messageStyle = { margin: "14px 0 0", padding: "10px", borderRadius: "8px", background: "#183b2c", color: "#7de0aa" };
const statsStyle = { display: "grid", gap: "7px", marginTop: "16px", padding: "14px", borderRadius: "10px", background: "#211b38", color: "#f2edff" };
