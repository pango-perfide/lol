export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: "relative", minHeight: "100vh", background: "#0d0b18" }}>
      <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 999, pointerEvents: "none", opacity: 0.42, backgroundImage: "linear-gradient(rgba(9, 8, 20, .18), rgba(9, 8, 20, .35)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/ac75256f-f1c4-4997-b19e-36f9b8e181ae.png)", backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}
