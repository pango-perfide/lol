export default function RecruitmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0d0b18", backgroundImage: "linear-gradient(rgba(9, 8, 20, .72), rgba(9, 8, 20, .88)), url(https://storage.googleapis.com/hostinger-agents-public-assets-prod/assets/43e780f5-60bf-46ec-99db-7afeabad5be5.png)", backgroundSize: "cover", backgroundPosition: "center", backgroundAttachment: "fixed" }}>
      {children}
    </div>
  );
}
