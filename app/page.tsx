// Homepage pubblica — server component.
// Legge prodotti e impostazioni da Postgres via Prisma e li passa ai componenti.
import { prisma } from "@/lib/prisma";
import type { ProdottoUI, ImpostazioniUI } from "@/lib/tipi";
import Loader from "@/components/public/Loader";
import CustomCursor from "@/components/public/CustomCursor";
import Nav from "@/components/public/Nav";
import Hero from "@/components/public/Hero";
import MenuSection from "@/components/public/MenuSection";
import BookingForm from "@/components/public/BookingForm";
import Footer from "@/components/public/Footer";
import RevealObserver from "@/components/public/RevealObserver";

// Impostazioni di default se il DB non è ancora stato popolato.
const IMPOSTAZIONI_DEFAULT: ImpostazioniUI = {
  id: "generale",
  nomePizzeria: "Pizzeria da Napoli",
  motto: "Tradizionalmente Moderna",
  indirizzo: "Via dei Tribunali 47, 80138 Napoli (NA)",
  telefono: "+39 081 000 0000",
  email: "info@pizzeriadanapoli.it",
  orarioPranzo: "12:00 – 15:00",
  orarioCena: "19:30 – 23:00",
  giornoChiusura: "Nessuno",
  postiTotali: 60,
};

// Sempre dati freschi dal database.
export const dynamic = "force-dynamic";

export default async function Home() {
  // Letture parallele; in caso di DB non configurato si usano i fallback.
  let prodotti: ProdottoUI[] = [];
  let impostazioni: ImpostazioniUI = IMPOSTAZIONI_DEFAULT;

  try {
    const [righe, imp] = await Promise.all([
      prisma.prodotto.findMany({
        where: { attivo: true },
        orderBy: [{ categoria: "asc" }, { ordine: "asc" }],
      }),
      prisma.impostazioni.findUnique({ where: { id: "generale" } }),
    ]);
    prodotti = righe.map((p) => ({ ...p, prezzo: Number(p.prezzo) }));
    if (imp) impostazioni = imp;
  } catch (err) {
    console.warn("[Home] Database non disponibile, uso i dati di default:", err);
  }

  return (
    <div className="sito-pubblico">
      <Loader />
      <CustomCursor />
      <RevealObserver />
      <Nav impostazioni={impostazioni} />
      <main>
        <Hero impostazioni={impostazioni} />
        <MenuSection prodotti={prodotti} />
        <BookingForm />
      </main>
      <Footer impostazioni={impostazioni} />
    </div>
  );
}
