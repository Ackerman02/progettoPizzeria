// ─────────────────────────────────────────────────────────────
// Costanti condivise tra sito pubblico, CMS e API.
// ─────────────────────────────────────────────────────────────

// Slot orari prenotabili (pranzo e cena).
export const SLOTS = ["12:30", "13:00", "13:30", "20:00", "20:30", "21:00", "21:30"] as const;

// Categorie del menù: slug (DB) → etichetta (UI).
export const CATEGORIE: { slug: string; label: string }[] = [
  { slug: "classiche", label: "Pizze Classiche" },
  { slug: "speciali", label: "Pizze Speciali" },
  { slug: "fritti", label: "Fritti" },
  { slug: "dolci", label: "Dolci" },
  { slug: "bevande", label: "Bevande" },
];

export type StatoPrenotazione = "attesa" | "confermata" | "rifiutata";
