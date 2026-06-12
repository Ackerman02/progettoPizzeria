// Layout radice dell'applicazione: carica i font Google e gli stili globali.
import type { Metadata } from "next";
import { Playfair_Display, Cormorant_Garamond, Space_Mono, Inter } from "next/font/google";
import "./globals.css";

// Font del sito pubblico, esposti come CSS custom properties.
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-body",
  display: "swap",
});
const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-mono",
  display: "swap",
});
// Font del CMS admin.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Pizzeria da Napoli — Dal 1923",
  description:
    "Pizzeria da Napoli — Tradizionalmente Moderna. Pizza napoletana autentica dal 1923 in Via dei Tribunali, Napoli.",
  keywords: ["pizzeria napoli", "pizza napoletana", "via dei tribunali", "dal 1923", "prenota tavolo"],
  openGraph: {
    title: "Pizzeria da Napoli — Dal 1923",
    description: "Tradizionalmente Moderna. La pizza napoletana autentica dal 1923.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body
        className={`${playfair.variable} ${cormorant.variable} ${spaceMono.variable} ${inter.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
