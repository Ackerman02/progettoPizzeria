// /api/prenotazioni
//  GET    — protetta: lista prenotazioni (filtri ?data= ?stato=)
//  POST   — pubblica: crea prenotazione con controllo disponibilità server-side
//  PATCH  — protetta: cambia stato (attesa|confermata|rifiutata) + email
//  DELETE — protetta: elimina prenotazione
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminCorrente } from "@/lib/auth";
import { verificaSlot } from "@/lib/disponibilita";
import {
  inviaNotificaNuovaPrenotazione,
  inviaConfermaPrenotazione,
  inviaRifiutoPrenotazione,
} from "@/lib/resend";

// Validatori coerenti con quelli del form pubblico.
const reTel = /^[+\d\s\-()]{6,20}$/;
const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// GET protetta — lista con filtri opzionali.
export async function GET(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const url = new URL(req.url);
  const data = url.searchParams.get("data") ?? undefined;
  const stato = url.searchParams.get("stato") ?? undefined;

  const where: Prisma.PrenotazioneWhereInput = {};
  if (data) where.data = data;
  if (stato && stato !== "tutte") where.stato = stato;

  const prenotazioni = await prisma.prenotazione.findMany({
    where,
    orderBy: [{ data: "asc" }, { ora: "asc" }, { creatoIl: "asc" }],
  });
  return NextResponse.json(prenotazioni);
}

// POST pubblica — crea una prenotazione.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ errore: "Richiesta non valida" }, { status: 400 });

  const nome = (b.nome ?? "").trim();
  const cognome = (b.cognome ?? "").trim();
  const email = (b.email ?? "").trim();
  const telefono = (b.telefono ?? "").trim();
  const data = (b.data ?? "").trim();
  const ora = (b.ora ?? "").trim();
  const persone = Number(b.persone);
  const note = (b.note ?? "").trim() || null;

  // Validazione server-side.
  if (nome.length < 2 || cognome.length < 2) {
    return NextResponse.json({ errore: "Nome e cognome obbligatori (min 2 caratteri)" }, { status: 400 });
  }
  // Limiti di lunghezza: endpoint pubblico, evita payload abnormi nel DB e nelle email.
  if (nome.length > 80 || cognome.length > 80 || email.length > 160 || telefono.length > 40) {
    return NextResponse.json({ errore: "Uno dei campi supera la lunghezza massima" }, { status: 400 });
  }
  if (note && note.length > 1000) {
    return NextResponse.json({ errore: "Le note superano la lunghezza massima (1000 caratteri)" }, { status: 400 });
  }
  if (!reTel.test(telefono)) {
    return NextResponse.json({ errore: "Numero di telefono non valido" }, { status: 400 });
  }
  if (!reEmail.test(email)) {
    return NextResponse.json({ errore: "Indirizzo email non valido" }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return NextResponse.json({ errore: "Data non valida" }, { status: 400 });
  }
  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);
  if (new Date(data) < oggi) {
    return NextResponse.json({ errore: "La data non può essere nel passato" }, { status: 400 });
  }
  if (!Number.isInteger(persone) || persone < 1 || persone > 10) {
    return NextResponse.json({ errore: "Numero di persone non valido" }, { status: 400 });
  }

  // Ri-controllo disponibilità server-side (la capienza potrebbe essere cambiata).
  const check = await verificaSlot(data, ora, persone);
  if (!check.ok) {
    return NextResponse.json({ errore: check.motivo }, { status: 409 });
  }

  const prenotazione = await prisma.prenotazione.create({
    data: { nome, cognome, email, telefono, data, ora, persone, note, stato: "attesa" },
  });

  // Notifica al ristoratore (non bloccante).
  try {
    await inviaNotificaNuovaPrenotazione(prenotazione);
  } catch (err) {
    console.warn("[Resend] Notifica nuova prenotazione fallita:", err);
  }

  return NextResponse.json(prenotazione, { status: 201 });
}

// PATCH protetta — cambia lo stato e invia l'email corrispondente.
export async function PATCH(req: Request) {
  const admin = await getAdminCorrente();
  if (!admin) return NextResponse.json({ errore: "Non autorizzato" }, { status: 401 });

  const b = await req.json().catch(() => null);
  if (!b?.id || !b?.stato) {
    return NextResponse.json({ errore: "ID e stato obbligatori" }, { status: 400 });
  }
  if (!["attesa", "confermata", "rifiutata"].includes(b.stato)) {
    return NextResponse.json({ errore: "Stato non valido" }, { status: 400 });
  }

  let prenotazione;
  try {
    prenotazione = await prisma.prenotazione.update({
      where: { id: b.id },
      data: { stato: b.stato },
    });
  } catch {
    return NextResponse.json({ errore: "Prenotazione non trovata" }, { status: 404 });
  }

  // Email al cliente in base al nuovo stato (non bloccante).
  try {
    if (b.stato === "confermata") await inviaConfermaPrenotazione(prenotazione);
    else if (b.stato === "rifiutata") await inviaRifiutoPrenotazione(prenotazione);
  } catch (err) {
    console.warn("[Resend] Email cambio stato fallita:", err);
  }

  return NextResponse.json(prenotazione);
}

// DELETE protetta — elimina una prenotazione.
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
    await prisma.prenotazione.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ errore: "Prenotazione non trovata" }, { status: 404 });
  }
}
