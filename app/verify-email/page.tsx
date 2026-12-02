"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [saving, setSaving] = useState(false);

  async function confirmEmail() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message || "Ce lien est invalide ou expiré.");
        return;
      }
      setVerified(true);
    } catch {
      setMessage("Impossible de confirmer cette adresse.");
    } finally {
      setSaving(false);
    }
  }

  if (verified) {
    return <main style={pageStyle}><section style={cardStyle}><p style={eyebrowStyle}>NEXUSCREW</p><h1>Adresse confirmée ✅</h1><p style={mutedStyle}>Ton adresse e-mail est confirmée. Tu peux maintenant te connecter à ton compte.</p><a href="/login" style={buttonStyle}>Se connecter</a></section></main>;
  }

  return <main style={pageStyle}><section style={cardStyle}><p style={eyebrowStyle}>NEXUSCREW</p><h1>Confirmer ton adresse</h1><p style={mutedStyle}>Clique sur le bouton ci-dessous pour valider ton adresse e-mail.</p><button type="button" onClick={confirmEmail} disabled={saving || !token} style={buttonStyle}>{saving ? "Confirmation..." : "Confirmer mon adresse e-mail"}</button>{message && <p style={errorStyle}>{message}</p>}</section></main>;
}

function Loading() {
  return <main style={pageStyle}><section style={cardStyle}><p style={mutedStyle}>Chargement...</p></section></main>;
}

export default function VerifyEmailPage() {
  return <Suspense fallback={<Loading />}><VerifyEmailForm /></Suspense>;
}

const pageStyle = { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", background: "linear-gradient(135deg, #120d2b, #4b163d)", color: "white", fontFamily: "Arial, sans-serif" };
const cardStyle = { width: "100%", maxWidth: "520px", padding: "38px", borderRadius: "20px", background: "rgba(25, 21, 43, 0.96)", border: "1px solid #51466f", textAlign: "center" as const, boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)" };
const eyebrowStyle = { color: "#a98cff", fontWeight: "bold", letterSpacing: "2px" };
const mutedStyle = { color: "#bdb7cf", lineHeight: 1.6 };
const buttonStyle = { display: "inline-block", marginTop: "18px", padding: "13px 22px", border: 0, borderRadius: "9px", background: "#8d62f5", color: "white", textDecoration: "none", fontWeight: "bold", cursor: "pointer" };
const errorStyle = { marginTop: "18px", padding: "12px", borderRadius: "8px", background: "#4a1f35", color: "#ffb3c7" };
