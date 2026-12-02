export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0d0b18", backgroundImage: "linear-gradient(rgba(9, 8, 20, .72), rgba(9, 8, 20, .88)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/ac75256f-f1c4-4997-b19e-36f9b8e181ae.png)", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      {children}
    </div>
  );
}
