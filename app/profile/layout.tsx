import ProfileSync from "../../components/ProfileSync";
import RiotAccountCard from "../../components/RiotAccountCard";

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: "relative", minHeight: "100vh", background: "#0d0b18" }}>
      <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 999, pointerEvents: "none", opacity: 0.42, backgroundImage: "linear-gradient(rgba(9, 8, 20, .18), rgba(9, 8, 20, .35)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/6e6bc082-86e0-4d95-8645-3a4455a49cba.png)", backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "relative", zIndex: 1 }}>
        <ProfileSync />
        {children}
        <div style={{ width: "100%", maxWidth: "680px", margin: "-24px auto 48px", padding: "0 20px", boxSizing: "border-box" }}><RiotAccountCard /></div>
      </div>
    </div>
  );
}
