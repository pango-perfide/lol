"use client";

import { useEffect, useState } from "react";

type Application = {
  id: number;
  message: string;
  status: "pending" | "accepted" | "rejected";
  pseudo: string;
  role_principal: string;
  niveau: string;
  role_recherche: string;
  equipe: string;
};

const backgroundImage = "url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/3c035f7b-6d03-4045-8c09-91b2dcf255c3.png)";

export default function TeamApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [message, setMessage] = useState("Chargement des candidatures...");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function loadApplications() {
    try {
      const response = await fetch("/api/applications/manage");
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message || "Impossible de charger les candidatures.");
        return;
      }
      setApplications(result);
      setMessage(result.length ? "" : "Aucune candidature reçue pour le moment.");
    } catch {
      setMessage("Impossible de joindre le serveur.");
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function updateApplication(id: number, status: "accepted" | "rejected") {
    setUpdatingId(id);
    setMessage("");
    try {
      const response = await fetch("/api/applications/manage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message || "La candidature n'a pas pu être mise à jour.");
        return;
      }
      setApplications((current) => current.map((application) => application.id === id ? { ...application, status } : application));
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main style={pageStyle}>
      <section style={containerStyle}>
        <p style={eyebrowStyle}>LEAGUE TEAM HUB</p>
        <h1>Gérer les candidatures</h1>
        <p style={mutedStyle}>Consulte les joueurs intéressés et traite leurs candidatures.</p>
        {message && <p style={mutedStyle}>{message}</p>}
        <div style={listStyle}>
          {applications.map((application) => (
            <article key={application.id} style={cardStyle}>
              <div style={headerStyle}>
                <div>
                  <p style={tagStyle}>{application.equipe}</p>
                  <h2>{application.pseudo}</h2>
                </div>
                <span style={statusStyle(application.status)}>
                  {application.status === "pending" ? "En attente" : application.status === "accepted" ? "Acceptée" : "Refusée"}
                </span>
              </div>
              <p style={mutedStyle}>Rôle : {application.role_principal} · Niveau : {application.niveau}</p>
              <p style={mutedStyle}>Candidature pour : {application.role_recherche}</p>
              <p>{application.message}</p>
              <div style={actionsStyle}>
                <button type="button" disabled={updatingId === application.id} onClick={() => updateApplication(application.id, "accepted")} style={acceptButtonStyle}>Accepter</button>
                <button type="button" disabled={updatingId === application.id} onClick={() => updateApplication(application.id, "rejected")} style={rejectButtonStyle}>Refuser</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

const pageStyle = {
  minHeight: "100vh",
  padding: "40px 20px",
  backgroundColor: "#0d0b18",
  backgroundImage: `linear-gradient(90deg, rgba(13, 11, 24, 0.94) 0%, rgba(13, 11, 24, 0.78) 55%, rgba(13, 11, 24, 0.58) 100%), ${backgroundImage}`,
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundAttachment: "fixed",
  color: "white",
  fontFamily: "Arial, sans-serif",
};
const containerStyle = { maxWidth: "900px", margin: "0 auto" };
const listStyle = { display: "grid", gap: "20px", marginTop: "30px" };
const cardStyle = { padding: "24px", borderRadius: "16px", background: "rgba(25, 21, 43, 0.94)", border: "1px solid #40395d", boxShadow: "0 16px 45px rgba(0, 0, 0, 0.28)" };
const headerStyle = { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" };
const eyebrowStyle = { color: "#a98cff", fontWeight: "bold", letterSpacing: "2px" };
const tagStyle = { color: "#a98cff", fontWeight: "bold", margin: 0 };
const mutedStyle = { color: "#bdb7cf", lineHeight: 1.6 };
const actionsStyle = { display: "flex", gap: "12px", marginTop: "20px" };
const acceptButtonStyle = { padding: "10px 16px", border: 0, borderRadius: "8px", background: "#2d9d68", color: "white", fontWeight: "bold", cursor: "pointer" };
const rejectButtonStyle = { padding: "10px 16px", border: 0, borderRadius: "8px", background: "#a8445e", color: "white", fontWeight: "bold", cursor: "pointer" };
function statusStyle(status: Application["status"]) {
  return {
    padding: "6px 10px",
    borderRadius: "999px",
    background: status === "pending" ? "#5d4a19" : status === "accepted" ? "#183b2c" : "#4a1f35",
    color: status === "pending" ? "#f3d36a" : status === "accepted" ? "#7de0aa" : "#ffb3c7",
    fontSize: "13px",
    fontWeight: "bold",
  };
}
