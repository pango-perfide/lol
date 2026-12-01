"use client";

const links = [
  { href: "/profile", title: "👤 Créer mon profil", text: "Présente ton rôle, ton niveau et tes disponibilités." },
  { href: "/team", title: "🛡️ Créer une équipe", text: "Rassemble tes joueurs et définis tes besoins." },
  { href: "/recruitment", title: "📣 Publier une annonce", text: "Recherche les rôles manquants pour ton équipe." },
  { href: "/search", title: "🔎 Rechercher une équipe", text: "Découvre les annonces et postule directement." },
  { href: "/team/applications", title: "📬 Gérer les candidatures", text: "Consulte les candidatures et réponds aux joueurs." },
];

export default function HomePage() {
  return (
    <main style={pageStyle}>
      <nav style={navStyle}>
        <a href="/" style={brandStyle}>League Team Hub</a>
        <a href="/search" style={navLinkStyle}>📋 Voir les annonces</a>
      </nav>

      <section style={heroStyle}>
        <p style={mainTitleStyle}>League Team Hub</p>
        <p style={eyebrowStyle}>LEAGUE OF LEGENDS · RECRUTEMENT</p>
        <h1 style={titleStyle}>Trouve ton équipe.<br /><span style={{ color: "#b99cff" }}>Construis ta légende.</span></h1>
        <p style={introStyle}>League Team Hub connecte les joueurs et les équipes qui partagent le même rôle, le même niveau et les mêmes objectifs.</p>
        <div style={heroActionsStyle}>
          <a href="/profile" style={primaryButtonStyle}>👤 Créer mon profil</a>
          <a href="/search" style={secondaryButtonStyle}>🔎 Rechercher une équipe</a>
        </div>
      </section>

      <section style={sectionStyle}>
        <p style={eyebrowStyle}>ACCÈS RAPIDE</p>
        <h2 style={headingStyle}>Tout ce qu'il te faut pour recruter</h2>
        <div style={gridStyle}>
          {links.map((link) => (
            <a key={link.href} href={link.href} style={cardStyle}>
              <span style={arrowStyle}>→</span>
              <h3 style={cardTitleStyle}>{link.title}</h3>
              <p style={cardTextStyle}>{link.text}</p>
            </a>
          ))}
        </div>
      </section>

      <footer style={footerStyle}>
        <span>League Team Hub</span>
        <span>Profils · Équipes · Recrutement · Candidatures</span>
      </footer>
    </main>
  );
}

const backgroundImage = "url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/46804562-bcbe-40af-8266-40b537c05f8f.png)";
const pageStyle = { minHeight: "100vh", backgroundColor: "#0d0b18", backgroundImage: `linear-gradient(90deg, rgba(13, 11, 24, 0.96) 0%, rgba(13, 11, 24, 0.78) 48%, rgba(13, 11, 24, 0.55) 100%), ${backgroundImage}`, backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed", color: "#f4f1ff", fontFamily: "Arial, sans-serif" };
const navStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: "1180px", margin: "0 auto", padding: "24px 28px" };
const brandStyle = { color: "white", textDecoration: "none", fontSize: "20px", fontWeight: "800" };
const navLinkStyle = { color: "#c8b9ff", textDecoration: "none", fontWeight: "700" };
const heroStyle = { maxWidth: "900px", margin: "0 auto", padding: "100px 28px 90px" };
const mainTitleStyle = { margin: 0, color: "#ffffff", fontSize: "clamp(30px, 5vw, 52px)", lineHeight: 1, fontWeight: "900", letterSpacing: "-1px" };
const eyebrowStyle = { color: "#a98cff", fontSize: "12px", letterSpacing: "2px", fontWeight: "800" };
const titleStyle = { margin: "20px 0", fontSize: "clamp(42px, 8vw, 78px)", lineHeight: 1.02, letterSpacing: "-2px" };
const introStyle = { maxWidth: "650px", color: "#bdb7cf", fontSize: "18px", lineHeight: 1.7 };
const heroActionsStyle = { display: "flex", flexWrap: "wrap" as const, gap: "12px", marginTop: "30px" };
const primaryButtonStyle = { display: "inline-block", padding: "14px 20px", borderRadius: "10px", background: "#8d62f5", color: "white", textDecoration: "none", fontWeight: "800" };
const secondaryButtonStyle = { display: "inline-block", padding: "14px 20px", borderRadius: "10px", border: "1px solid #51466f", color: "#eee9ff", textDecoration: "none", fontWeight: "800" };
const sectionStyle = { maxWidth: "1180px", margin: "0 auto", padding: "70px 28px" };
const headingStyle = { margin: "10px 0 30px", fontSize: "clamp(30px, 5vw, 48px)" };
const gridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" };
const cardStyle = { display: "block", padding: "24px", minHeight: "160px", border: "1px solid #40395d", borderRadius: "16px", background: "rgba(25, 21, 43, 0.9)", color: "white", textDecoration: "none" };
const arrowStyle = { color: "#a98cff", fontSize: "26px" };
const cardTitleStyle = { margin: "22px 0 8px", fontSize: "19px" };
const cardTextStyle = { margin: 0, color: "#bdb7cf", lineHeight: 1.5 };
const footerStyle = { display: "flex", justifyContent: "space-between", gap: "20px", maxWidth: "1180px", margin: "0 auto", padding: "30px 28px 45px", borderTop: "1px solid rgba(43, 37, 64, 0.8)", color: "#77718d", fontSize: "13px", flexWrap: "wrap" as const };
