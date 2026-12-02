export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0d0b18", backgroundImage: "linear-gradient(rgba(9, 8, 20, .72), rgba(9, 8, 20, .88)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/6e6bc082-86e0-4d95-8645-3a4455a49cba.png)", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      {children}
    </div>
  );
}
