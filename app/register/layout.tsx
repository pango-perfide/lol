export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0d0b18", backgroundImage: "linear-gradient(rgba(9, 8, 20, .72), rgba(9, 8, 20, .88)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/3c035f7b-6d03-4045-8c09-91b2dcf255c3.png)", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      {children}
    </div>
  );
}
