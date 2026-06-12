// GET /api/prenotazioni/disponibilita?data=YYYY-MM-DD
// Pubblico, sola lettura: ritorna la disponibilità di ogni slot per popolare il form.
import { NextResponse } from "next/server";
import { calcolaDisponibilita, getPostiTotali } from "@/lib/disponibilita";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const data = url.searchParams.get("data");

  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return NextResponse.json({ errore: "Parametro 'data' non valido" }, { status: 400 });
  }

  const [slot, postiTotali] = await Promise.all([calcolaDisponibilita(data), getPostiTotali()]);
  return NextResponse.json({ data, slot, postiTotali });
}
