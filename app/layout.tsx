import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Titres du hero
const didot = localFont({
  src: "../fonts/Didot Title.otf",
  variable: "--font-didot",
  display: "swap",
});

// Interface : navigation, accroche, boutons
const montserrat = localFont({
  src: "../fonts/Montserrat-VariableFont_wght.ttf",
  variable: "--font-montserrat",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Atlantic Palace",
  description: "Reveal animation — Next.js + GSAP",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${didot.variable} ${montserrat.variable}`}>
      <head>
        <noscript>
          <style>{`.hero{visibility:visible!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
