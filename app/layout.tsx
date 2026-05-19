import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TuAgendaWeb | Turnos online",
  description: "Web comercial con sistema de turnos online para negocios.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="bg-neutral-950 text-white">{children}</body>
    </html>
  );
}
