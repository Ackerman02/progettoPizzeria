// ─────────────────────────────────────────────────────────────
// Seed del database — Pizzeria da Napoli
// Popola: 25 prodotti del menù, le impostazioni di default e un admin di test.
// Lanciare con: npx prisma db seed
// ─────────────────────────────────────────────────────────────
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

// Credenziali admin di default (cambiarle in produzione — vedi README).
const ADMIN_EMAIL = "admin@pizzeriadanapoli.it";
const ADMIN_PASSWORD = "pizza1923";

// Voce del menù pre-mappata sullo schema Prodotto.
type Voce = {
  nome: string;
  categoria: string;
  descrizione: string;
  ingredienti: string[];
  prezzo: number;
  mustTry?: boolean;
};

// Menù completo trascritto dal sito di riferimento (prezzi come numero, categorie come slug).
const MENU: Voce[] = [
  // ── Pizze Classiche ──
  {
    categoria: "classiche",
    nome: "Margherita DOP",
    descrizione: "La classica per eccellenza. Semplice, perfetta, irriproducibile.",
    ingredienti: ["Pomodoro San Marzano DOP", "Fior di latte di Agerola", "Basilico fresco", "Olio EVO"],
    prezzo: 8,
    mustTry: true,
  },
  {
    categoria: "classiche",
    nome: "Marinara 'e Napule",
    descrizione: "La pizza più antica: senza formaggio, solo l'essenza del pomodoro.",
    ingredienti: ["Pomodoro San Marzano DOP", "Aglio di Nubia", "Origano selvatico", "Olio EVO"],
    prezzo: 6,
  },
  {
    categoria: "classiche",
    nome: "Cosacca Antica",
    descrizione: "Ricetta del 1847, nata per onorare lo Zar Nicola II in visita a Napoli.",
    ingredienti: ["Pomodoro San Marzano DOP", "Pecorino romano stagionato", "Basilico", "Olio EVO"],
    prezzo: 8,
  },
  {
    categoria: "classiche",
    nome: "Regina Margherita",
    descrizione: "La nostra rivisitazione premium con i pomodorini del Piennolo del Vesuvio.",
    ingredienti: ["Pomodorini del Piennolo DOP", "Fior di latte", "Parmigiano Reggiano 24 mesi", "Basilico"],
    prezzo: 10,
  },
  {
    categoria: "classiche",
    nome: "Diavola Fumante",
    descrizione: "Per chi cerca il fuoco: salame piccante calabrese su base rossa intensa.",
    ingredienti: ["Pomodoro San Marzano", "Fior di latte", "Salame piccante calabrese", "Peperoncino di Calabria", "Olio EVO"],
    prezzo: 11,
  },

  // ── Pizze Speciali ──
  {
    categoria: "speciali",
    nome: "Montanara Fritta",
    descrizione: "L'impasto viene prima fritto e poi passato al forno: due cotture, un'unica magia.",
    ingredienti: ["Impasto a 48h", "Passata di pomodoro San Marzano", "Fior di latte", "Basilico", "Parmigiano"],
    prezzo: 13,
    mustTry: true,
  },
  {
    categoria: "speciali",
    nome: "Riccia col Cilento",
    descrizione: "La piccantezza della 'nduja incontra la dolcezza del provolone del Monaco.",
    ingredienti: ["Nduja di Spilinga", "Provolone del Monaco DOP", "Friarielli di campo", "Pomodoro datterino"],
    prezzo: 14,
  },
  {
    categoria: "speciali",
    nome: "Salsiccia e Friarielli",
    descrizione: "Il matrimonio più antico della cucina napoletana, sulla pizza.",
    ingredienti: ["Salsiccia artigianale napoletana", "Friarielli saltati in padella", "Provola affumicata irpina", "Aglio"],
    prezzo: 13,
  },
  {
    categoria: "speciali",
    nome: "Quattro Formaggi Vesuvio",
    descrizione: "Un vulcano di formaggi campani selezionati, con sentori tostati di noce.",
    ingredienti: ["Fior di latte", "Scamorza affumicata", "Gorgonzola DOP", "Parmigiano 24 mesi", "Noci di Sorrento"],
    prezzo: 14,
  },
  {
    categoria: "speciali",
    nome: "'O Rre 'e Napule",
    descrizione: "La pizza del re: tartufo nero estivo e porcini su velluto di patata.",
    ingredienti: ["Crema di patate", "Provola affumicata", "Funghi porcini", "Tartufo nero estivo", "Prezzemolo"],
    prezzo: 18,
  },

  // ── Fritti ──
  {
    categoria: "fritti",
    nome: "Cuoppo Misto",
    descrizione: "Il cono della felicità napoletana: assortimento di fritture del giorno.",
    ingredienti: ["Montanarine al pomodoro", "Crocchè di patate", "Zeppoline salate", "Piennolo fritto"],
    prezzo: 9,
    mustTry: true,
  },
  {
    categoria: "fritti",
    nome: "Montanarine al Ragù",
    descrizione: "Dischetti di pizza fritta con il ragù lento di quattro ore e ricotta.",
    ingredienti: ["Impasto pizza", "Ragù napoletano (4h)", "Ricotta di bufala", "Basilico"],
    prezzo: 8,
  },
  {
    categoria: "fritti",
    nome: "Crocchè 'e Patate",
    descrizione: "Croccanti fuori, filanti dentro: patate e fior di latte in armonia.",
    ingredienti: ["Patate di Avellino", "Fior di latte filante", "Uova", "Prezzemolo", "Panatura dorata"],
    prezzo: 6,
  },
  {
    categoria: "fritti",
    nome: "Frittatina di Pasta",
    descrizione: "Pasta al ragù fritta in pastella: il simbolo della street food partenopea.",
    ingredienti: ["Pasta mista", "Ragù napoletano", "Besciamella", "Provola", "Pastella croccante"],
    prezzo: 5,
  },
  {
    categoria: "fritti",
    nome: "Zeppola Salata",
    descrizione: "Pasta di pizza soffice e fritta, farcita con ricotta fresca e cicoli.",
    ingredienti: ["Pasta di pizza 48h", "Ricotta di bufala fresca", "Cicoli di maiale", "Pepe nero"],
    prezzo: 6,
  },

  // ── Dolci ──
  {
    categoria: "dolci",
    nome: "Sfogliatella Riccia",
    descrizione: "Ventidue strati di pasta sfoglia sottilissima con ricotta di bufala e cedro.",
    ingredienti: ["Pasta sfoglia artigianale", "Ricotta di bufala", "Semolino", "Cedro candito", "Cannella"],
    prezzo: 4,
  },
  {
    categoria: "dolci",
    nome: "Babà al Rum",
    descrizione: "Inzuppato con cura per ore nel rum jamaicano artigianale. Servito con panna.",
    ingredienti: ["Lievitato artigianale", "Rum Jamaica invecchiato", "Sciroppo di zucchero", "Panna montata"],
    prezzo: 5,
    mustTry: true,
  },
  {
    categoria: "dolci",
    nome: "Pastiera Napoletana",
    descrizione: "La torta della Pasqua napoletana, disponibile tutto l'anno solo da noi.",
    ingredienti: ["Frolla al burro", "Grano cotto", "Ricotta di pecora", "Fiori d'arancio", "Aromi citrus"],
    prezzo: 4.5,
  },
  {
    categoria: "dolci",
    nome: "Struffoli di Nonna",
    descrizione: "Piccole sfere di pasta fritta con miele di castagno e confettini colorati.",
    ingredienti: ["Farina 00", "Uova biologiche", "Miele di castagno campano", "Confettini colorati", "Buccia di limone"],
    prezzo: 5,
  },
  {
    categoria: "dolci",
    nome: "Delizia al Limone",
    descrizione: "Pan di spagna soffice, crema al limone di Sorrento, glassa candida al limoncello.",
    ingredienti: ["Pan di Spagna", "Crema pasticcera al limone IGP", "Limoncello artigianale", "Glassa bianca"],
    prezzo: 5,
  },

  // ── Bevande ──
  {
    categoria: "bevande",
    nome: "Limoncello Artigianale",
    descrizione: "Fatto in casa con limoni di Sorrento IGP. Servito ghiacciato al bicchierino.",
    ingredienti: ["Limoni Sorrento IGP", "Alcol neutro", "Zucchero di canna", "Acqua oligominerale"],
    prezzo: 4,
  },
  {
    categoria: "bevande",
    nome: "Birra Artigianale Vesuvio",
    descrizione: "Ambrata locale con note di caramello e luppolo equilibrato. Non filtrata.",
    ingredienti: ["Malto d'orzo campano", "Luppolo Cascade", "Lievito artigianale", "Acqua del Vesuvio"],
    prezzo: 6,
  },
  {
    categoria: "bevande",
    nome: "Acqua San Pellegrino",
    descrizione: "Naturale o frizzante, nel classico formato da 75cl.",
    ingredienti: ["Acqua minerale naturale (75cl)", "oppure frizzante (75cl)"],
    prezzo: 2.5,
  },
  {
    categoria: "bevande",
    nome: "Vino della Casa",
    descrizione: "Aglianico del Vesuvio rosso o Greco di Tufo bianco. Selezione stagionale.",
    ingredienti: ["Aglianico del Vesuvio DOC (rosso)", "oppure Greco di Tufo DOCG (bianco)", "Calice da 15cl"],
    prezzo: 5,
  },
  {
    categoria: "bevande",
    nome: "Aranciata Amara",
    descrizione: "Rossa siciliana artigianale, estratta a freddo, leggermente amara e profumata.",
    ingredienti: ["Succo di arancia rossa 30%", "Acqua", "Zucchero di canna", "Estratti naturali"],
    prezzo: 3,
  },
];

async function main() {
  console.log("🌱 Seed in corso...");

  // ── Prodotti ──
  // Reset per rendere il seed idempotente.
  await prisma.prodotto.deleteMany();
  await prisma.prodotto.createMany({
    data: MENU.map((v, i) => ({
      nome: v.nome,
      categoria: v.categoria,
      descrizione: v.descrizione,
      ingredienti: v.ingredienti.join(", "),
      prezzo: new Prisma.Decimal(v.prezzo),
      mustTry: v.mustTry ?? false,
      ordine: i,
      attivo: true,
    })),
  });
  console.log(`  ✓ ${MENU.length} prodotti inseriti`);

  // ── Impostazioni ──
  await prisma.impostazioni.upsert({
    where: { id: "generale" },
    update: {},
    create: {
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
    },
  });
  console.log("  ✓ Impostazioni create");

  // ── Admin ──
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.admin.upsert({
    where: { email: ADMIN_EMAIL },
    update: { password: passwordHash },
    create: { email: ADMIN_EMAIL, password: passwordHash },
  });
  console.log(`  ✓ Admin: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);

  console.log("✅ Seed completato.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
