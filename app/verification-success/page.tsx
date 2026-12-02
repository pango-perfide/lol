export default function VerificationSuccessPage() {
  return (
    <main style={pageStyle}>
      <section style={cardStyle}>
        <p style={eyebrowStyle}>NEXUSCREW</p>
        <h1>Adresse confirmée ✅</h1>
        <p style={mutedStyle}>Ton adresse e-mail est confirmée. Tu peux maintenant te connecter à ton compte.</p>
        <a href="/login" style={buttonStyle}>Se connecter</a>
      </section>
    </main>
  );
}

const pageStyle = { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px", background: "linear-gradient(135deg, #120d2b, #4b163d)", color: "white", fontFamily: "Arial, sans-serif" };
const cardStyle = { width: "100%", maxWidth: "520px", padding: "38px", borderRadius: "20px", background: "rgba(25, 21, 43, 0.96)", border: "1px solid #51466f", textAlign: "center" as const, boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)" };
const eyebrowStyle = { color: "#a98cff", fontWeight: "bold", letterSpacing: "2px" };
const mutedStyle = { color: "#bdb7cf", lineHeight: 1.6 };
const buttonStyle = { display: "inline-block", marginTop: "18px", padding: "13px 22px", borderRadius: "9px", background: "#8d62f5", color: "white", textDecoration: "none", fontWeight: "bold" };
