import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa Momo — Boutique Apartments in Graz",
  description: "Reveal animation — Next.js + GSAP",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Police d'affichage (proche de l'originale) + police UI */}
        <link
          href="https://fonts.googleapis.com/css2?family=Gloock&family=Inter:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <noscript>
          <style>{`.hero{visibility:visible!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
