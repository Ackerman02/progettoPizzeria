// Dashboard admin — statistiche del giorno e prenotazioni odierne con azioni inline.
import { prisma } from "@/lib/prisma";
import PrenotazioniGiorno from "@/components/admin/PrenotazioniGiorno";

export const dynamic = "force-dynamic";

// Data odierna in formato YYYY-MM-DD (orario locale del server).
function oggiISO(): string {
  const o = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${o.getFullYear()}-${pad(o.getMonth() + 1)}-${pad(o.getDate())}`;
}

export default async function Dashboard() {
  const oggi = oggiISO();

  const [totalePizze, prenotazioniOggi, inAttesa] = await Promise.all([
    prisma.prodotto.count({ where: { attivo: true } }),
    prisma.prenotazione.findMany({
      where: { data: oggi },
      orderBy: [{ ora: "asc" }, { creatoIl: "asc" }],
    }),
    prisma.prenotazione.count({ where: { stato: "attesa" } }),
  ]);

  const copertiConfermati = prenotazioniOggi
    .filter((p) => p.stato === "confermata")
    .reduce((tot, p) => tot + p.persone, 0);

  const stats = [
    { num: totalePizze, label: "Prodotti a menù" },
    { num: prenotazioniOggi.length, label: "Prenotazioni oggi" },
    { num: copertiConfermati, label: "Coperti confermati oggi" },
    { num: inAttesa, label: "In attesa (totale)" },
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <p className="admin-sub">Panoramica della giornata di oggi</p>

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="card stat-card">
            <div className="stat-num">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <h2>Prenotazioni di oggi</h2>
      <PrenotazioniGiorno iniziali={prenotazioniOggi} />
    </>
  );
}
