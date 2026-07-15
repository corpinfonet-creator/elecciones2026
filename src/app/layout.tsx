import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "El Cenepa Decide | Elecciones 2026",
  description: "Plataforma mobile-first de participación electoral distrital.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
