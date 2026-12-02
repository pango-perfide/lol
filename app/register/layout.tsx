export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: "relative", minHeight: "100vh", background: "#0d0b18" }}>
      <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 999, pointerEvents: "none", opacity: 0.42, backgroundImage: "linear-gradient(rgba(9, 8, 20, .18), rgba(9, 8, 20, .35)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/3c035f7b-6d03-4045-8c09-91b2dcf255c3.png)", backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}
