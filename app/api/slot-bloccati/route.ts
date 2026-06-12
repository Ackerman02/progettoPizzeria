// /api/slot-bloccati — gestione blocco manuale degli slot (tutto protetto).
//  GET    — lista per data (?data=)
//  POST   — blocca uno slot (data, ora, motivo?)
//  DELETE — sblocca uno slot (?data= &ora=)
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminCorrente } from "@/lib/auth";
import { SLOTS } from "@/lib/costanti";

export async function GET(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const url = new URL(req.url);
  const data = url.searchParams.get("data") ?? undefined;
  const bloccati = await prisma.slotBloccato.findMany({
    where: data ? { data } : {},
    orderBy: [{ data: "asc" }, { ora: "asc" }],
  });
  return NextResponse.json(bloccati);
}

export async function POST(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const b = await req.json().catch(() => null);
  const data = (b?.data ?? "").trim();
  const ora = (b?.ora ?? "").trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !(SLOTS as readonly string[]).includes(ora)) {
    return NextResponse.json({ errore: "Data o ora non validi" }, { status: 400 });
  }

  const bloccato = await prisma.slotBloccato.upsert({
    where: { data_ora: { data, ora } },
    update: { motivo: b.motivo ?? null },
    create: { data, ora, motivo: b.motivo ?? null },
  });
  return NextResponse.json(bloccato, { status: 201 });
}

export async function DELETE(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const url = new URL(req.url);
  const data = url.searchParams.get("data") ?? "";
  const ora = url.searchParams.get("ora") ?? "";
  if (!data || !ora) return NextResponse.json({ errore: "data e ora obbligatori" }, { status: 400 });

  await prisma.slotBloccato.deleteMany({ where: { data, ora } });
  return NextResponse.json({ ok: true });
}
