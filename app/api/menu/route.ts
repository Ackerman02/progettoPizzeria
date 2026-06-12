// /api/menu — GET pubblico (solo prodotti attivi), POST/PUT/DELETE protette.
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminCorrente } from "@/lib/auth";
import { CATEGORIE } from "@/lib/costanti";

export const dynamic = "force-dynamic";

// Limite per la foto base64 (≈300KB di data URL: la compressione client mira a ≤200KB,
// lasciamo margine ma evitiamo che un payload enorme gonfi il DB e la home pubblica).
const MAX_FOTO_CHARS = 300 * 1024;
const SLUG_VALIDI = CATEGORIE.map((c) => c.slug);

// Serializza i Decimal in number per il JSON.
function serializza(p: any) {
  return { ...p, prezzo: Number(p.prezzo) };
}

// Valida i campi comuni a POST/PUT. Ritorna un messaggio d'errore o null.
function validaProdotto(b: any, parziale: boolean): string | null {
  if (!parziale || b.categoria !== undefined) {
    if (b.categoria !== undefined && !SLUG_VALIDI.includes(b.categoria)) {
      return "Categoria non valida";
    }
  }
  if (b.foto != null && typeof b.foto === "string" && b.foto.length > MAX_FOTO_CHARS) {
    return "Immagine troppo grande (max ~200KB)";
  }
  if (b.prezzo !== undefined) {
    const n = Number(b.prezzo);
    if (!Number.isFinite(n) || n < 0 || n > 100000) return "Prezzo non valido";
  }
  return null;
}

// GET pubblico: ritorna tutti i prodotti attivi ordinati.
// Con ?all=1 e sessione valida ritorna anche quelli non attivi (per il CMS).
export async function GET(req: Request) {
  const url = new URL(req.url);
  const tutti = url.searchParams.get("all") === "1";

  let where: Prisma.ProdottoWhereInput = { attivo: true };
  if (tutti) {
    const admin = await getAdminCorrente();
    if (admin) where = {};
  }

  const prodotti = await prisma.prodotto.findMany({
    where,
    orderBy: [{ categoria: "asc" }, { ordine: "asc" }],
  });
  return NextResponse.json(prodotti.map(serializza));
}

// POST protetta: crea un nuovo prodotto.
export async function POST(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const b = await req.json();
  if (!b.nome || !b.categoria) {
    return NextResponse.json({ errore: "Nome e categoria obbligatori" }, { status: 400 });
  }
  const errore = validaProdotto(b, false);
  if (errore) return NextResponse.json({ errore }, { status: 400 });

  const prodotto = await prisma.prodotto.create({
    data: {
      nome: b.nome,
      categoria: b.categoria,
      descrizione: b.descrizione ?? "",
      ingredienti: b.ingredienti ?? "",
      prezzo: new Prisma.Decimal(b.prezzo ?? 0),
      foto: b.foto ?? null,
      mustTry: Boolean(b.mustTry),
      ordine: Number(b.ordine ?? 0),
      attivo: b.attivo ?? true,
    },
  });
  return NextResponse.json(serializza(prodotto), { status: 201 });
}

// PUT protetta: aggiorna un prodotto esistente (id nel body).
export async function PUT(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const b = await req.json();
  if (!b.id) return NextResponse.json({ errore: "ID mancante" }, { status: 400 });
  const errore = validaProdotto(b, true);
  if (errore) return NextResponse.json({ errore }, { status: 400 });

  const dati: Prisma.ProdottoUpdateInput = {};
  if (b.nome !== undefined) dati.nome = b.nome;
  if (b.categoria !== undefined) dati.categoria = b.categoria;
  if (b.descrizione !== undefined) dati.descrizione = b.descrizione;
  if (b.ingredienti !== undefined) dati.ingredienti = b.ingredienti;
  if (b.prezzo !== undefined) dati.prezzo = new Prisma.Decimal(b.prezzo);
  if (b.foto !== undefined) dati.foto = b.foto;
  if (b.mustTry !== undefined) dati.mustTry = Boolean(b.mustTry);
  if (b.ordine !== undefined) dati.ordine = Number(b.ordine);
  if (b.attivo !== undefined) dati.attivo = Boolean(b.attivo);

  try {
    const prodotto = await prisma.prodotto.update({ where: { id: b.id }, data: dati });
    return NextResponse.json(serializza(prodotto));
  } catch {
    return NextResponse.json({ errore: "Prodotto non trovato" }, { status: 404 });
  }
}

// DELETE protetta: elimina un prodotto (id come query ?id= o nel body).
export async function DELETE(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const url = new URL(req.url);
  let id = url.searchParams.get("id") ?? undefined;
  if (!id) {
    const b = await req.json().catch(() => ({}));
    id = b.id;
  }
  if (!id) return NextResponse.json({ errore: "ID mancante" }, { status: 400 });

  try {
    await prisma.prodotto.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ errore: "Prodotto non trovato" }, { status: 404 });
  }
}
