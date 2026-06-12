// ─────────────────────────────────────────────────────────────
// Email transazionali via Resend.
// Tre funzioni: notifica al ristoratore, conferma e rifiuto al cliente.
// Le chiamate sono volutamente non bloccanti per chi le invoca (vedi try/catch
// nei route handler): un errore email non deve far fallire l'operazione principale.
// ─────────────────────────────────────────────────────────────
import { Resend } from "resend";

const FROM = process.env.RESEND_FROM ?? "Pizzeria da Napoli <onboarding@resend.dev>";
const RISTORATORE = process.env.RISTORATORE_EMAIL ?? "info@pizzeriadanapoli.it";

// Inizializzazione lazy: il client viene creato alla prima email, non al load del modulo
// (così la build non fallisce se RESEND_API_KEY non è ancora configurata).
let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");
  }
  return _resend;
}

// Dati minimi di una prenotazione usati nei template.
export interface DatiPrenotazione {
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  data: string;
  ora: string;
  persone: number;
  note?: string | null;
}

// Escapa i caratteri HTML: i campi della prenotazione provengono da input pubblico
// e vengono inseriti nel corpo HTML dell'email → previene injection di markup/script.
function esc(v: string | number | null | undefined): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Formatta YYYY-MM-DD in italiano leggibile (es. "12 giugno 2026").
function formattaData(dataISO: string): string {
  const [y, m, d] = dataISO.split("-");
  const mesi = [
    "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
    "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
  ];
  return `${parseInt(d, 10)} ${mesi[parseInt(m, 10) - 1]} ${y}`;
}

// Wrapper HTML comune con palette del brand.
function layout(titolo: string, corpo: string): string {
  return `
  <div style="font-family: Georgia, 'Times New Roman', serif; background:#0D0D0D; color:#FAF3E0; padding:32px; max-width:560px; margin:0 auto; border-radius:12px;">
    <p style="font-family: 'Courier New', monospace; letter-spacing:0.3em; text-transform:uppercase; color:#D4A017; font-size:11px; margin:0 0 8px;">Pizzeria da Napoli &middot; Dal 1923</p>
    <h1 style="font-size:24px; color:#FAF3E0; margin:0 0 16px;">${titolo}</h1>
    ${corpo}
    <hr style="border:none; border-top:1px solid rgba(212,160,23,0.2); margin:24px 0;">
    <p style="font-size:12px; color:#EDE0C4; opacity:0.6; margin:0;">Via dei Tribunali 47, 80138 Napoli (NA) &middot; +39 081 000 0000</p>
  </div>`;
}

function dettaglio(p: DatiPrenotazione): string {
  return `
  <div style="background:rgba(255,255,255,0.04); border-radius:8px; padding:16px 20px; font-family:'Courier New', monospace; font-size:14px; color:#D4A017; line-height:2;">
    <div>Cliente: ${esc(p.nome)} ${esc(p.cognome)}</div>
    <div>Data: ${esc(formattaData(p.data))} — ${esc(p.ora)}</div>
    <div>Persone: ${esc(p.persone)}</div>
    <div>Telefono: ${esc(p.telefono)}</div>
    <div>Email: ${esc(p.email)}</div>
    <div>Note: ${p.note && p.note.trim() ? esc(p.note) : "Nessuna nota"}</div>
  </div>`;
}

/** Notifica al ristoratore di una nuova prenotazione ricevuta. */
export async function inviaNotificaNuovaPrenotazione(p: DatiPrenotazione) {
  return getResend().emails.send({
    from: FROM,
    to: RISTORATORE,
    subject: `Nuova prenotazione — ${p.nome} ${p.cognome} (${p.data} ${p.ora})`,
    html: layout(
      "Nuova prenotazione ricevuta",
      `<p style="color:#EDE0C4;">È arrivata una nuova richiesta di prenotazione in attesa di conferma.</p>${dettaglio(p)}`
    ),
  });
}

/** Conferma al cliente che la prenotazione è stata accettata. */
export async function inviaConfermaPrenotazione(p: DatiPrenotazione) {
  return getResend().emails.send({
    from: FROM,
    to: p.email,
    subject: "La tua prenotazione è confermata — Pizzeria da Napoli",
    html: layout(
      `Ci vediamo presto, ${esc(p.nome)}!`,
      `<p style="color:#EDE0C4;">La tua prenotazione è stata <strong style="color:#1B5E20;">confermata</strong>. Ti aspettiamo!</p>${dettaglio(p)}`
    ),
  });
}

/** Comunica al cliente che la prenotazione non può essere accolta. */
export async function inviaRifiutoPrenotazione(p: DatiPrenotazione) {
  return getResend().emails.send({
    from: FROM,
    to: p.email,
    subject: "Aggiornamento sulla tua prenotazione — Pizzeria da Napoli",
    html: layout(
      `Ci dispiace, ${esc(p.nome)}`,
      `<p style="color:#EDE0C4;">Purtroppo non possiamo accogliere la tua prenotazione per la data e l'orario richiesti. Ti invitiamo a riprovare con un altro orario o a contattarci telefonicamente.</p>${dettaglio(p)}`
    ),
  });
}
