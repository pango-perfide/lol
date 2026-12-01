import type { Metadata } from "next";
import type { ReactNode } from "react";
import NotificationBell from "../components/NotificationBell";

export const metadata: Metadata = {
  title: "NexusCrew",
  description: "NexusCrew, la plateforme pour trouver des joueurs et créer des équipes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        <NotificationBell />
        {children}
      </body>
    </html>
  );
}
