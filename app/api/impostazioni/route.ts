// /api/impostazioni — GET pubblico, PUT protetto.
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminCorrente } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Valori di default usati se il record non esiste ancora.
const DEFAULT = {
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

// GET pubblico — ritorna le impostazioni (o i default).
export async function GET() {
  const imp = await prisma.impostazioni.findUnique({ where: { id: "generale" } });
  return NextResponse.json(imp ?? DEFAULT);
}

// PUT protetto — upsert del record "generale".
export async function PUT(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ errore: "Richiesta non valida" }, { status: 400 });

  const dati = {
    nomePizzeria: b.nomePizzeria ?? DEFAULT.nomePizzeria,
    motto: b.motto ?? DEFAULT.motto,
    indirizzo: b.indirizzo ?? DEFAULT.indirizzo,
    telefono: b.telefono ?? DEFAULT.telefono,
    email: b.email ?? DEFAULT.email,
    orarioPranzo: b.orarioPranzo ?? DEFAULT.orarioPranzo,
    orarioCena: b.orarioCena ?? DEFAULT.orarioCena,
    giornoChiusura: b.giornoChiusura ?? DEFAULT.giornoChiusura,
    postiTotali: Number(b.postiTotali ?? DEFAULT.postiTotali),
  };

  const imp = await prisma.impostazioni.upsert({
    where: { id: "generale" },
    update: dati,
    create: { id: "generale", ...dati },
  });
  return NextResponse.json(imp);
}
