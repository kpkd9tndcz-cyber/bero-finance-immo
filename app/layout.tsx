import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BERO Finance Immo",
  description: "Pilotage financier personnel et immobilier en francais.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr-CA">
      <body>{children}</body>
    </html>
  );
}
