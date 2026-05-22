/**
 * emailjs-handler.js — Gestione notifiche email via EmailJS
 *
 * CONFIGURAZIONE NECESSARIA:
 *  1. Registrarsi su https://www.emailjs.com
 *  2. Creare un Service (Gmail, Outlook, ecc.) → copiare il Service ID
 *  3. Creare un Template con le variabili sotto → copiare il Template ID
 *  4. Andare su Account → API Keys → copiare la Public Key
 *  5. Sostituire i tre placeholder qui sotto
 *
 * Variabili disponibili nel template EmailJS:
 *  {{from_name}}          — Nome e cognome del cliente
 *  {{data_prenotazione}}  — Data scelta
 *  {{ora_prenotazione}}   — Orario scelto
 *  {{numero_persone}}     — Numero di commensali
 *  {{telefono}}           — Telefono del cliente
 *  {{email_cliente}}      — Email del cliente
 *  {{note}}               — Note aggiuntive
 */

/* ═══════════════════════════════════════════════
   CREDENZIALI — sostituire con i dati reali
   ═══════════════════════════════════════════════ */
var EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';   // ← Account → API Keys
var EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';   // ← Email Services → Service ID
var EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';  // ← Email Templates → Template ID

/**
 * Inizializza l'SDK EmailJS.
 * Va chiamata una sola volta all'avvio dell'applicazione.
 */
function initEmailJS() {
  if (typeof emailjs === 'undefined') {
    console.warn('[EmailJS] SDK non trovato. Verifica che il CDN sia caricato in index.html.');
    return;
  }
  emailjs.init(EMAILJS_PUBLIC_KEY);
}

/**
 * Invia la notifica di prenotazione al ristoratore.
 *
 * @param {Object} dati  Dati raccolti dal form di prenotazione
 * @returns {Promise}    Promise risolta con la risposta EmailJS
 */
function inviaNotifica(dati) {
  if (typeof emailjs === 'undefined') {
    return Promise.reject(new Error('EmailJS SDK non disponibile'));
  }

  var templateParams = {
    from_name:         dati.nome + ' ' + dati.cognome,
    data_prenotazione: dati.data,
    ora_prenotazione:  dati.ora,
    numero_persone:    dati.persone,
    telefono:          dati.telefono,
    email_cliente:     dati.email,
    note:              (dati.note && dati.note.trim()) || 'Nessuna nota',
  };

  return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
}
