// ─────────────────────────────────────────────────────────────
// Logica di disponibilità degli slot di prenotazione.
// Usata sia dall'endpoint pubblico (per popolare il form) sia dal POST
// (ri-controllo server-side prima dell'insert).
// ─────────────────────────────────────────────────────────────
import { prisma } from "./prisma";
import { SLOTS } from "./costanti";

export interface DisponibilitaSlot {
  ora: string;
  occupati: number;
  rimanenti: number;
  pieno: boolean;
  bloccato: boolean;
}

// Numero di coperti totali configurato nelle impostazioni (fallback 60).
export async function getPostiTotali(): Promise<number> {
  const imp = await prisma.impostazioni.findUnique({ where: { id: "generale" } });
  return imp?.postiTotali ?? 60;
}

/**
 * Calcola la disponibilità di tutti gli slot per una data.
 * I posti occupati contano le prenotazioni NON rifiutate (attesa + confermata).
 */
export async function calcolaDisponibilita(data: string): Promise<DisponibilitaSlot[]> {
  const postiTotali = await getPostiTotali();

  const [prenotazioni, bloccati] = await Promise.all([
    prisma.prenotazione.findMany({
      where: { data, stato: { not: "rifiutata" } },
      select: { ora: true, persone: true },
    }),
    prisma.slotBloccato.findMany({ where: { data }, select: { ora: true } }),
  ]);

  const occupatiPerOra = new Map<string, number>();
  for (const p of prenotazioni) {
    occupatiPerOra.set(p.ora, (occupatiPerOra.get(p.ora) ?? 0) + p.persone);
  }
  const oreBloccate = new Set(bloccati.map((b) => b.ora));

  return SLOTS.map((ora) => {
    const occupati = occupatiPerOra.get(ora) ?? 0;
    const bloccato = oreBloccate.has(ora);
    const rimanenti = Math.max(0, postiTotali - occupati);
    return {
      ora,
      occupati,
      rimanenti,
      pieno: bloccato || rimanenti <= 0,
      bloccato,
    };
  });
}

/**
 * Verifica se uno slot può accogliere `persone` commensali.
 * Ritorna { ok: true } oppure { ok: false, motivo } per un messaggio all'utente.
 */
export async function verificaSlot(
  data: string,
  ora: string,
  persone: number
): Promise<{ ok: true } | { ok: false; motivo: string }> {
  if (!SLOTS.includes(ora as (typeof SLOTS)[number])) {
    return { ok: false, motivo: "Orario non valido." };
  }

  const slot = (await calcolaDisponibilita(data)).find((s) => s.ora === ora);
  if (!slot) return { ok: false, motivo: "Orario non valido." };
  if (slot.bloccato) return { ok: false, motivo: "Questo orario non è prenotabile." };
  if (persone > slot.rimanenti) {
    return { ok: false, motivo: "Posti insufficienti in questo slot. Scegline un altro." };
  }
  return { ok: true };
}
