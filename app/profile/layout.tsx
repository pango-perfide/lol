export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: "relative", minHeight: "100vh", background: "#0d0b18" }}>
      <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(9, 8, 20, .62), rgba(9, 8, 20, .82)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/6e6bc082-86e0-4d95-8645-3a4455a49cba.png)", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }} />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}
