/**
 * booking.js — Logica slot orari, localStorage prenotazioni,
 *              validazione form, pannello admin
 * Pizzeria da Napoli
 */

/* inviaNotifica è globale — definita in emailjs-handler.js caricato prima */

/* ─────────────────────────────────────────────────────────────
   COSTANTI
   ───────────────────────────────────────────────────────────── */
const SLOTS     = ['12:30', '13:00', '13:30', '20:00', '20:30', '21:00', '21:30'];
const CAPACITA  = 60;
const LS_PREFIX = 'prenotazioni_';

/* ─────────────────────────────────────────────────────────────
   LOCALSTORAGE
   ───────────────────────────────────────────────────────────── */

/** Legge le prenotazioni di uno specifico slot (data + ora). */
function getPrenotazioni(data, ora) {
  try {
    return JSON.parse(localStorage.getItem(`${LS_PREFIX}${data}_${ora}`)) ?? [];
  } catch {
    return [];
  }
}

/** Calcola quanti posti sono già occupati in uno slot. */
function getPostiOccupati(data, ora) {
  return getPrenotazioni(data, ora)
    .reduce((tot, p) => tot + Number(p.persone || 0), 0);
}

/** Salva una nuova prenotazione nello slot corretto. */
function savePrenotazione(dati) {
  const key  = `${LS_PREFIX}${dati.data}_${dati.ora}`;
  const list = getPrenotazioni(dati.data, dati.ora);
  list.push({
    ...dati,
    id:        Date.now().toString(36),
    timestamp: new Date().toISOString(),
  });
  localStorage.setItem(key, JSON.stringify(list));
}

/* ─────────────────────────────────────────────────────────────
   RENDER SLOT
   ───────────────────────────────────────────────────────────── */

/** Restituisce il valore corrente del campo data. */
function getDataSelezionata() {
  return (document.getElementById('data')?.value ?? '').trim();
}

/** Restituisce l'ora selezionata (hidden input). */
function getOraSelezionata() {
  return (document.getElementById('ora')?.value ?? '').trim();
}

/** Aggiorna la griglia degli slot per la data fornita. */
function renderSlots(data) {
  const container = document.getElementById('slot-grid');
  const oraInput  = document.getElementById('ora');
  if (!container || !oraInput) return;

  if (!data) {
    container.innerHTML = '<p class="slot-placeholder">Seleziona prima una data.</p>';
    oraInput.value = '';
    return;
  }

  const oraCorrente = getOraSelezionata();
  container.innerHTML = '';

  SLOTS.forEach(ora => {
    const occupati  = getPostiOccupati(data, ora);
    const rimanenti = CAPACITA - occupati;
    const pieno     = rimanenti <= 0;

    const btn = document.createElement('button');
    btn.type      = 'button';
    btn.className = 'slot' + (pieno ? ' full' : '') + (ora === oraCorrente ? ' selected' : '');
    btn.dataset.ora = ora;
    btn.setAttribute('aria-label', pieno
      ? `${ora} — Completo`
      : `${ora} — ${rimanenti} posti disponibili`);

    btn.innerHTML = `
      <span class="slot-time">${ora}</span>
      <span class="slot-availability">${pieno ? 'Completo' : rimanenti + ' posti'}</span>`;

    if (!pieno) {
      btn.addEventListener('click', () => onSlotClick(btn, data, ora, oraInput, container));
    } else {
      /* Mantiene pointer-events attivi per consentire la shake animation */
      btn.style.pointerEvents = 'auto';
      btn.addEventListener('click', () => {
        btn.classList.add('shake');
        btn.addEventListener('animationend', () => btn.classList.remove('shake'), { once: true });
      });
    }

    container.appendChild(btn);
  });
}

/** Gestisce la selezione di uno slot disponibile. */
function onSlotClick(btn, data, ora, oraInput, container) {
  container.querySelectorAll('.slot').forEach(s => s.classList.remove('selected'));
  btn.classList.add('selected');
  oraInput.value = ora;
  /* Pulisce eventuale errore sullo slot */
  const slotError = document.querySelector('.slot-error');
  if (slotError) slotError.textContent = '';
}

/* ─────────────────────────────────────────────────────────────
   VALIDAZIONE FORM
   ───────────────────────────────────────────────────────────── */

const VALIDATORS = {
  nome:     v => v.trim().length >= 2              ? null : 'Inserisci il nome (min 2 caratteri)',
  cognome:  v => v.trim().length >= 2              ? null : 'Inserisci il cognome (min 2 caratteri)',
  telefono: v => /^[+\d\s\-()]{6,20}$/.test(v.trim()) ? null : 'Numero di telefono non valido',
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : 'Indirizzo email non valido',
  data:     v => {
    if (!v) return 'Seleziona una data';
    const oggi = new Date(); oggi.setHours(0, 0, 0, 0);
    const sel  = new Date(v);
    return sel >= oggi ? null : 'La data non può essere nel passato';
  },
  persone:  v => v ? null : 'Seleziona il numero di persone',
  ora:      v => v ? null : 'Seleziona un orario',
};

/**
 * Valida tutti i campi del form.
 * Mostra i messaggi di errore inline e restituisce true se tutto è valido.
 */
function validateForm(form) {
  let valido = true;

  Object.entries(VALIDATORS).forEach(([fieldName, validate]) => {
    const field = form.elements[fieldName];
    if (!field) return;

    const valore   = field.value;
    const errore   = validate(valore);
    const gruppo   = field.closest('.form-group') ?? field.parentElement;
    const errSpan  = gruppo?.querySelector('.field-error')
                  ?? document.querySelector('.slot-error');

    if (errore) {
      valido = false;
      gruppo?.classList.add('has-error');
      if (errSpan) errSpan.textContent = errore;
    } else {
      gruppo?.classList.remove('has-error');
      if (errSpan) errSpan.textContent = '';
    }
  });

  return valido;
}

/* ─────────────────────────────────────────────────────────────
   MODALE CONFERMA
   ───────────────────────────────────────────────────────────── */

function apriModale(dati) {
  const modal   = document.getElementById('modal-conferma');
  const details = document.getElementById('modal-details');

  if (!modal) return;

  if (details) {
    details.innerHTML = `
      <div>&#128100; ${dati.nome} ${dati.cognome}</div>
      <div>&#128197; ${formattaData(dati.data)} &mdash; ${dati.ora}</div>
      <div>&#128101; ${dati.persone} ${dati.persone === '1' ? 'persona' : 'persone'}</div>
      <div>&#128222; ${dati.telefono}</div>`;
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');

  /* Chiusura */
  const chiudiBtn = document.getElementById('modal-close');
  const overlay   = document.getElementById('modal-overlay');
  const chiudi    = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };
  chiudiBtn?.addEventListener('click', chiudi, { once: true });
  overlay?.addEventListener('click', chiudi, { once: true });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') chiudi();
  }, { once: true });
}

/** Formatta YYYY-MM-DD in formato italiano leggibile. */
function formattaData(dataISO) {
  const [y, m, d] = dataISO.split('-');
  const mesi = ['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
  return `${parseInt(d)} ${mesi[parseInt(m) - 1]} ${y}`;
}

/* ─────────────────────────────────────────────────────────────
   PANNELLO ADMIN (URL ?admin=1)
   ───────────────────────────────────────────────────────────── */

function initAdmin() {
  if (new URLSearchParams(window.location.search).get('admin') !== '1') return;

  const panel = document.getElementById('admin-panel');
  if (!panel) return;

  panel.style.display = 'block';
  panel.removeAttribute('aria-hidden');

  renderAdminTable();

  document.getElementById('admin-clear')?.addEventListener('click', () => {
    if (!confirm('Sei sicuro di voler eliminare TUTTE le prenotazioni?')) return;

    Object.keys(localStorage)
      .filter(k => k.startsWith(LS_PREFIX))
      .forEach(k => localStorage.removeItem(k));

    renderAdminTable();
  });
}

/** Ricostruisce la tabella delle prenotazioni nel pannello admin. */
function renderAdminTable() {
  const container = document.getElementById('admin-table-container');
  if (!container) return;

  const chiavi = Object.keys(localStorage)
    .filter(k => k.startsWith(LS_PREFIX))
    .sort();

  if (chiavi.length === 0) {
    container.innerHTML = '<p class="admin-empty">Nessuna prenotazione salvata.</p>';
    return;
  }

  /* Raccoglie tutte le prenotazioni in ordine cronologico */
  const tutte = chiavi.flatMap(k => {
    try { return JSON.parse(localStorage.getItem(k)) ?? []; }
    catch { return []; }
  }).sort((a, b) => (a.data + a.ora).localeCompare(b.data + b.ora));

  const righe = tutte.map(p => `
    <tr>
      <td>${p.data ?? '—'}</td>
      <td>${p.ora ?? '—'}</td>
      <td>${(p.nome ?? '') + ' ' + (p.cognome ?? '')}</td>
      <td>${p.persone ?? '—'}</td>
      <td>${p.telefono ?? '—'}</td>
      <td>${p.email ?? '—'}</td>
      <td>${p.note || '—'}</td>
      <td style="font-size:0.5rem;opacity:0.4">${p.id ?? ''}</td>
    </tr>`).join('');

  container.innerHTML = `
    <p style="font-family:var(--font-mono);font-size:0.6rem;color:var(--oro);margin-bottom:0.75rem;letter-spacing:0.2em;">
      TOTALE: ${tutte.length} prenotazioni
    </p>
    <table>
      <thead>
        <tr>
          <th>Data</th><th>Ora</th><th>Nominativo</th>
          <th>Persone</th><th>Telefono</th><th>Email</th>
          <th>Note</th><th>ID</th>
        </tr>
      </thead>
      <tbody>${righe}</tbody>
    </table>`;
}

/* ─────────────────────────────────────────────────────────────
   INIT
   ───────────────────────────────────────────────────────────── */

function initBooking() {
  const form      = document.getElementById('booking-form');
  const dataInput = document.getElementById('data');
  if (!form || !dataInput) return;

  /* Data minima: oggi */
  const oggi = new Date();
  const pad  = n => String(n).padStart(2, '0');
  dataInput.min = `${oggi.getFullYear()}-${pad(oggi.getMonth() + 1)}-${pad(oggi.getDate())}`;

  /* Al cambio data → aggiorna gli slot */
  dataInput.addEventListener('change', () => {
    const data = dataInput.value;
    /* Reset ora selezionata quando si cambia data */
    const oraInput = document.getElementById('ora');
    if (oraInput) oraInput.value = '';
    renderSlots(data);
  });

  /* Submit form */
  form.addEventListener('submit', async e => {
    e.preventDefault();

    if (!validateForm(form)) return;

    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('loading');
    }

    const dati = {
      nome:     form.elements.nome.value.trim(),
      cognome:  form.elements.cognome.value.trim(),
      telefono: form.elements.telefono.value.trim(),
      email:    form.elements.email.value.trim(),
      data:     form.elements.data.value,
      ora:      form.elements.ora.value,
      persone:  form.elements.persone.value,
      note:     form.elements.note.value.trim(),
    };

    /* Controlla di nuovo la capienza (potrebbe essere cambiata nel frattempo) */
    const occupati = getPostiOccupati(dati.data, dati.ora);
    if (occupati + Number(dati.persone) > CAPACITA) {
      const slotError = document.querySelector('.slot-error');
      if (slotError) slotError.textContent = 'Posti insufficienti in questo slot. Scegline un altro.';
      if (submitBtn) { submitBtn.disabled = false; submitBtn.classList.remove('loading'); }
      renderSlots(dati.data);
      return;
    }

    /* Salva in localStorage */
    savePrenotazione(dati);

    /* Tenta l'invio email (non bloccante: se fallisce mostriamo comunque la conferma) */
    try {
      await inviaNotifica(dati);
    } catch (err) {
      console.warn('[EmailJS] Invio fallito:', err);
    }

    /* Reimposta form e UI */
    form.reset();
    const oraInput = document.getElementById('ora');
    if (oraInput) oraInput.value = '';
    document.getElementById('slot-grid').innerHTML =
      '<p class="slot-placeholder">Seleziona prima una data per vedere gli orari disponibili.</p>';

    if (submitBtn) { submitBtn.disabled = false; submitBtn.classList.remove('loading'); }

    apriModale(dati);
  });

  /* Pannello admin */
  initAdmin();
}
