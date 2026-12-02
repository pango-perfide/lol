"use client";

import { useState, type FormEvent } from "react";

const backgroundImage = "url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/3c035f7b-6d03-4045-8c09-91b2dcf255c3.png)";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [showResend, setShowResend] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setShowResend(false);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      setMessage(result.message);
      if (response.ok) {
        setEmail("");
        setPassword("");
        setShowResend(true);
      }
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setSaving(false);
    }
  }

  async function resendVerification() {
    setResending(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      setMessage(result.message);
    } catch {
      setMessage("Impossible de joindre le serveur.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main style={pageStyle}>
      <section style={cardStyle}>
        <p style={eyebrowStyle}>NEXUSCREW</p>
        <h1>Créer un compte</h1>
        <p style={mutedStyle}>Crée ton compte pour retrouver ton profil et gérer tes candidatures.</p>
        <form onSubmit={handleSubmit} style={formStyle}>
          <label>Adresse e-mail<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="toi@exemple.com" style={inputStyle} /></label>
          <label>Mot de passe<input type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="8 caractères minimum" style={inputStyle} /></label>
          <button type="submit" disabled={saving} style={buttonStyle}>{saving ? "Création..." : "Créer mon compte"}</button>
        </form>
        {showResend && <button type="button" onClick={resendVerification} disabled={resending || !email} style={secondaryButtonStyle}>{resending ? "Envoi..." : "Renvoyer un lien de confirmation"}</button>}
        {message && <p style={messageStyle}>{message}</p>}
        <p style={footerTextStyle}>Déjà un compte ? <a href="/login" style={linkStyle}>Se connecter</a></p>
      </section>
    </main>
  );
}

const pageStyle = { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", backgroundColor: "#0d0b18", backgroundImage: `linear-gradient(90deg, rgba(13, 11, 24, 0.94) 0%, rgba(13, 11, 24, 0.78) 55%, rgba(13, 11, 24, 0.58) 100%), ${backgroundImage}`, backgroundSize: "cover", backgroundPosition: "center", color: "white", fontFamily: "Arial, sans-serif" };
const cardStyle = { width: "100%", maxWidth: "460px", padding: "36px", borderRadius: "20px", background: "rgba(25, 21, 43, 0.95)", border: "1px solid #40395d", boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)" };
const formStyle = { display: "flex", flexDirection: "column" as const, gap: "18px", marginTop: "26px" };
const inputStyle = { display: "block", width: "100%", marginTop: "8px", padding: "13px", boxSizing: "border-box" as const, border: "1px solid #40395d", borderRadius: "9px", background: "#121020", color: "white", fontSize: "15px" };
const eyebrowStyle = { color: "#a98cff", fontWeight: "bold", letterSpacing: "2px" };
const mutedStyle = { color: "#bdb7cf", lineHeight: 1.6 };
const buttonStyle = { padding: "14px", border: 0, borderRadius: "9px", background: "#8d62f5", color: "white", fontWeight: "bold", cursor: "pointer" };
const secondaryButtonStyle = { width: "100%", marginTop: "14px", padding: "12px", border: "1px solid #8d62f5", borderRadius: "9px", background: "transparent", color: "#d8ccff", fontWeight: "bold", cursor: "pointer" };
const messageStyle = { margin: "18px 0 0", padding: "12px", borderRadius: "8px", background: "#183b2c", color: "#7de0aa" };
const footerTextStyle = { marginTop: "24px", color: "#bdb7cf", textAlign: "center" as const };
const linkStyle = { color: "#c8b9ff", fontWeight: "bold" };
