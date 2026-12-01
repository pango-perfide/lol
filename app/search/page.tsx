"use client";

import { useEffect, useState } from "react";

const roles = ["Top", "Jungle", "Mid", "Bot", "Support"];
const levels = ["Iron / Bronze", "Silver / Gold", "Platinum / Emerald", "Diamond", "Master+"];

type SearchType = "players" | "teams";

type Player = {
  id: number;
  pseudo: string;
  role_principal: string;
  niveau: string;
  jours_disponibles: string[] | string;
  heure_debut: string;
  heure_fin: string;
  experience?: string;
  description?: string;
};

type Team = {
  id: number;
  nom: string;
  description: string;
  niveau: string;
  objectif: string;
  roles_recherches: string[] | string;
  horaires: string;
};

export default function SearchPage() {
  const [type, setType] = useState<SearchType>("players");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [niveau, setNiveau] = useState("");
  const [results, setResults] = useState<Player[] | Team[]>([]);
  const [message, setMessage] = useState("Chargement des profils...");

  async function loadResults(nextType = type) {
    setMessage("Recherche en cours...");

    try {
      const params = new URLSearchParams({ type: nextType, q: query, role, niveau });
      const response = await fetch(`/api/search?${params.toString()}`);
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Impossible de charger les résultats.");
        return;
      }

      setResults(result);
      setMessage(result.length ? "" : "Aucun résultat trouvé.");
    } catch {
      setMessage("Impossible de joindre le serveur.");
    }
  }

  useEffect(() => {
    loadResults("players");
  }, []);

  function changeType(nextType: SearchType) {
    setType(nextType);
    setResults([]);
    loadResults(nextType);
  }

  return (
    <main style={pageStyle}>
      <section style={containerStyle}>
        <p style={eyebrowStyle}>🔎 RECHERCHE</p>
        <h1>Trouve ton joueur ou ton équipe</h1>
        <p style={mutedStyle}>Recherche un profil, une équipe ou un besoin précis.</p>

        <div style={tabsStyle}>
          <button type="button" onClick={() => changeType("players")} style={type === "players" ? activeTabStyle : tabStyle}>
            👤 Joueurs
          </button>
          <button type="button" onClick={() => changeType("teams")} style={type === "teams" ? activeTabStyle : tabStyle}>
            🛡️ Équipes
          </button>
        </div>

        <form onSubmit={(event) => { event.preventDefault(); loadResults(); }} style={filtersStyle}>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={type === "players" ? "Rechercher un pseudo..." : "Rechercher une équipe..."} style={inputStyle} />

          {type === "players" && (
            <select value={role} onChange={(event) => setRole(event.target.value)} style={inputStyle}>
              <option value="">Tous les rôles</option>
              {roles.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          )}

          <select value={niveau} onChange={(event) => setNiveau(event.target.value)} style={inputStyle}>
            <option value="">Tous les niveaux</option>
            {levels.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>

          <button type="submit" style={searchButtonStyle}>Rechercher</button>
        </form>

        {message && <p style={mutedStyle}>{message}</p>}

        <div style={listStyle}>
          {type === "players" && (results as Player[]).map((player) => (
            <article key={player.id} style={cardStyle}>
              <p style={tagStyle}>👤 Joueur</p>
              <h2>{player.pseudo}</h2>
              <p style={mutedStyle}>Rôle : {player.role_principal} · Niveau : {player.niveau}</p>
              <p style={mutedStyle}>Disponibilités : {player.heure_debut} à {player.heure_fin}</p>
              {player.description && <p>{player.description}</p>}
            </article>
          ))}

          {type === "teams" && (results as Team[]).map((team) => (
            <article key={team.id} style={cardStyle}>
              <p style={tagStyle}>🛡️ Équipe</p>
              <h2>{team.nom}</h2>
              <p style={mutedStyle}>Niveau : {team.niveau} · Objectif : {team.objectif}</p>
              <p>{team.description}</p>
              <p style={mutedStyle}>Horaires : {team.horaires}</p>
              <p style={mutedStyle}>Rôles recherchés : {formatList(team.roles_recherches)}</p>
              <a href={`/recruitment?teamId=${team.id}`} style={buttonStyle}>Voir les recrutements</a>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function formatList(value: string[] | string) {
  if (Array.isArray(value)) return value.join(", ");
  try { return JSON.parse(value).join(", "); } catch { return value; }
}

const pageStyle = { minHeight: "100vh", padding: "40px 20px", backgroundColor: "#0d0b18", color: "white", fontFamily: "Arial, sans-serif" };
const containerStyle = { maxWidth: "1000px", margin: "0 auto" };
const tabsStyle = { display: "flex", gap: "10px", margin: "28px 0 16px" };
const tabStyle = { padding: "12px 18px", border: "1px solid #51466f", borderRadius: "9px", background: "transparent", color: "#eee9ff", fontWeight: "bold", cursor: "pointer" };
const activeTabStyle = { ...tabStyle, background: "#8d62f5", borderColor: "#8d62f5" };
const filtersStyle = { display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: "10px", alignItems: "center", marginBottom: "28px" };
const inputStyle = { width: "100%", padding: "12px", boxSizing: "border-box" as const, border: "1px solid #40395d", borderRadius: "8px", background: "#121020", color: "white", fontSize: "15px" };
const searchButtonStyle = { padding: "12px 18px", border: 0, borderRadius: "8px", background: "#8d62f5", color: "white", fontWeight: "bold", cursor: "pointer" };
const listStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px", marginTop: "24px" };
const cardStyle = { padding: "24px", borderRadius: "16px", background: "rgba(25, 21, 43, 0.94)", border: "1px solid #40395d" };
const eyebrowStyle = { color: "#a98cff", fontWeight: "bold", letterSpacing: "2px" };
const tagStyle = { color: "#a98cff", fontWeight: "bold" };
const mutedStyle = { color: "#bdb7cf", lineHeight: 1.6 };
const buttonStyle = { display: "inline-block", marginTop: "12px", padding: "11px 16px", borderRadius: "8px", background: "#8d62f5", color: "white", textDecoration: "none", fontWeight: "bold" };
