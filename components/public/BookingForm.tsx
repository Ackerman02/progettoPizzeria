"use client";
// Form di prenotazione: campi, slot orari con disponibilità live (fetch al cambio data),
// validazione client, invio a /api/prenotazioni e modale di conferma.
import { useEffect, useMemo, useState } from "react";

interface SlotInfo {
  ora: string;
  occupati: number;
  rimanenti: number;
  pieno: boolean;
  bloccato: boolean;
}

interface DatiForm {
  nome: string;
  cognome: string;
  telefono: string;
  email: string;
  data: string;
  persone: string;
  ora: string;
  note: string;
}

const VUOTO: DatiForm = {
  nome: "",
  cognome: "",
  telefono: "",
  email: "",
  data: "",
  persone: "",
  ora: "",
  note: "",
};

// Validatori coerenti con il backend.
const VALIDATORS: Record<string, (v: string) => string | null> = {
  nome: (v) => (v.trim().length >= 2 ? null : "Inserisci il nome (min 2 caratteri)"),
  cognome: (v) => (v.trim().length >= 2 ? null : "Inserisci il cognome (min 2 caratteri)"),
  telefono: (v) => (/^[+\d\s\-()]{6,20}$/.test(v.trim()) ? null : "Numero di telefono non valido"),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : "Indirizzo email non valido"),
  data: (v) => {
    if (!v) return "Seleziona una data";
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);
    return new Date(v) >= oggi ? null : "La data non può essere nel passato";
  },
  persone: (v) => (v ? null : "Seleziona il numero di persone"),
  ora: (v) => (v ? null : "Seleziona un orario"),
};

function formattaData(dataISO: string): string {
  const [y, m, d] = dataISO.split("-");
  const mesi = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  return `${parseInt(d, 10)} ${mesi[parseInt(m, 10) - 1]} ${y}`;
}

export default function BookingForm() {
  const [dati, setDati] = useState<DatiForm>(VUOTO);
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [caricamentoSlot, setCaricamentoSlot] = useState(false);
  const [invio, setInvio] = useState(false);
  const [modale, setModale] = useState<DatiForm | null>(null);
  const [shakeOra, setShakeOra] = useState<string | null>(null);

  // Data minima = oggi.
  const minData = useMemo(() => {
    const o = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${o.getFullYear()}-${pad(o.getMonth() + 1)}-${pad(o.getDate())}`;
  }, []);

  // Al cambio data carica la disponibilità degli slot.
  useEffect(() => {
    if (!dati.data) {
      setSlots([]);
      return;
    }
    let annullato = false;
    setCaricamentoSlot(true);
    fetch(`/api/prenotazioni/disponibilita?data=${dati.data}`)
      .then((r) => r.json())
      .then((res) => {
        if (!annullato) setSlots(res.slot ?? []);
      })
      .catch(() => {
        if (!annullato) setSlots([]);
      })
      .finally(() => {
        if (!annullato) setCaricamentoSlot(false);
      });
    return () => {
      annullato = true;
    };
  }, [dati.data]);

  const aggiorna = (campo: keyof DatiForm, valore: string) => {
    setDati((d) => {
      // Cambiare data azzera l'orario selezionato.
      if (campo === "data") return { ...d, data: valore, ora: "" };
      return { ...d, [campo]: valore };
    });
    setErrori((e) => ({ ...e, [campo]: "" }));
  };

  const selezionaSlot = (slot: SlotInfo) => {
    if (slot.pieno) {
      setShakeOra(slot.ora);
      setTimeout(() => setShakeOra(null), 500);
      return;
    }
    aggiorna("ora", slot.ora);
  };

  const valida = (): boolean => {
    const nuovi: Record<string, string> = {};
    let ok = true;
    for (const [campo, fn] of Object.entries(VALIDATORS)) {
      const err = fn((dati as any)[campo] ?? "");
      if (err) {
        nuovi[campo] = err;
        ok = false;
      }
    }
    setErrori(nuovi);
    return ok;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valida()) return;

    setInvio(true);
    try {
      const res = await fetch("/api/prenotazioni", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...dati, persone: Number(dati.persone) }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setErrori((er) => ({ ...er, ora: body.errore ?? "Errore durante la prenotazione." }));
        // Ricarica disponibilità in caso di conflitto posti.
        if (res.status === 409 && dati.data) {
          const d = await fetch(`/api/prenotazioni/disponibilita?data=${dati.data}`).then((r) => r.json());
          setSlots(d.slot ?? []);
        }
        return;
      }

      setModale(dati);
      setDati(VUOTO);
      setSlots([]);
    } catch {
      setErrori((er) => ({ ...er, ora: "Errore di rete. Riprova." }));
    } finally {
      setInvio(false);
    }
  };

  return (
    <section id="prenota" className="booking-section" aria-label="Prenota un tavolo">
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-eyebrow">Riserva il tuo posto</p>
          <h2 className="section-title">Prenota un Tavolo</h2>
          <p className="section-subtitle">
            Capienza massima 60 posti. Seleziona data e orario disponibile.
          </p>
        </header>

        <div className="booking-wrapper" data-reveal>
          <form className="booking-form" noValidate onSubmit={onSubmit} aria-label="Modulo di prenotazione tavolo">
            <div className="form-row">
              <Campo
                id="nome"
                label="Nome"
                required
                placeholder="Mario"
                value={dati.nome}
                onChange={(v) => aggiorna("nome", v)}
                errore={errori.nome}
                autoComplete="given-name"
              />
              <Campo
                id="cognome"
                label="Cognome"
                required
                placeholder="Esposito"
                value={dati.cognome}
                onChange={(v) => aggiorna("cognome", v)}
                errore={errori.cognome}
                autoComplete="family-name"
              />
            </div>

            <div className="form-row">
              <Campo
                id="telefono"
                label="Telefono"
                required
                type="tel"
                placeholder="+39 081 000 0000"
                value={dati.telefono}
                onChange={(v) => aggiorna("telefono", v)}
                errore={errori.telefono}
                autoComplete="tel"
              />
              <Campo
                id="email"
                label="Email"
                required
                type="email"
                placeholder="mario@esempio.it"
                value={dati.email}
                onChange={(v) => aggiorna("email", v)}
                errore={errori.email}
                autoComplete="email"
              />
            </div>

            <div className="form-row">
              <Campo
                id="data"
                label="Data"
                required
                type="date"
                min={minData}
                value={dati.data}
                onChange={(v) => aggiorna("data", v)}
                errore={errori.data}
              />
              <div className={`form-group ${errori.persone ? "has-error" : ""}`}>
                <label htmlFor="persone">
                  Numero di persone <span className="required" aria-hidden="true">*</span>
                </label>
                <select id="persone" value={dati.persone} onChange={(e) => aggiorna("persone", e.target.value)} required>
                  <option value="">Seleziona</option>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "persona" : "persone"}
                    </option>
                  ))}
                </select>
                <span className="field-error">{errori.persone}</span>
              </div>
            </div>

            <div className="form-group full-width">
              <label>
                Orario <span className="required" aria-hidden="true">*</span>
              </label>
              <div className="slot-grid" aria-label="Orari disponibili">
                {!dati.data && (
                  <p className="slot-placeholder">
                    Seleziona prima una data per vedere gli orari disponibili.
                  </p>
                )}
                {dati.data && caricamentoSlot && <p className="slot-placeholder">Caricamento orari…</p>}
                {dati.data &&
                  !caricamentoSlot &&
                  slots.map((slot) => (
                    <button
                      key={slot.ora}
                      type="button"
                      className={`slot ${slot.pieno ? "full" : ""} ${
                        dati.ora === slot.ora ? "selected" : ""
                      } ${shakeOra === slot.ora ? "shake" : ""}`}
                      aria-label={
                        slot.pieno ? `${slot.ora} — Completo` : `${slot.ora} — ${slot.rimanenti} posti disponibili`
                      }
                      onClick={() => selezionaSlot(slot)}
                    >
                      <span className="slot-time">{slot.ora}</span>
                      <span className="slot-availability">
                        {slot.bloccato ? "Chiuso" : slot.pieno ? "Completo" : `${slot.rimanenti} posti`}
                      </span>
                    </button>
                  ))}
              </div>
              <span className="field-error slot-error">{errori.ora}</span>
            </div>

            <div className="form-group full-width">
              <label htmlFor="note">Note (opzionale)</label>
              <textarea
                id="note"
                rows={3}
                placeholder="Allergie, occasioni speciali, richieste particolari..."
                value={dati.note}
                onChange={(e) => aggiorna("note", e.target.value)}
              />
            </div>

            <button type="submit" className="submit-btn" disabled={invio}>
              <span>{invio ? "Invio…" : "Conferma Prenotazione"}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Modale di conferma */}
      <div className={`modal ${modale ? "open" : ""}`} role="dialog" aria-modal="true" aria-hidden={!modale}>
        <div className="modal-overlay" onClick={() => setModale(null)} />
        <div className="modal-content">
          <div className="modal-icon" aria-hidden="true">
            ✓
          </div>
          <h2>Prenotazione Inviata!</h2>
          <p>Grazie per aver scelto Pizzeria da Napoli. Riceverai conferma via email.</p>
          {modale && (
            <div className="modal-details">
              <div>👤 {modale.nome} {modale.cognome}</div>
              <div>📅 {formattaData(modale.data)} — {modale.ora}</div>
              <div>👥 {modale.persone} {modale.persone === "1" ? "persona" : "persone"}</div>
              <div>📞 {modale.telefono}</div>
            </div>
          )}
          <button className="modal-close-btn" onClick={() => setModale(null)}>
            Perfetto!
          </button>
        </div>
      </div>
    </section>
  );
}

// Campo input riutilizzabile con etichetta ed errore.
function Campo(props: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  placeholder?: string;
  errore?: string;
  min?: string;
  autoComplete?: string;
}) {
  return (
    <div className={`form-group ${props.errore ? "has-error" : ""}`}>
      <label htmlFor={props.id}>
        {props.label}{" "}
        {props.required && (
          <span className="required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={props.id}
        type={props.type ?? "text"}
        placeholder={props.placeholder}
        value={props.value}
        min={props.min}
        autoComplete={props.autoComplete}
        onChange={(e) => props.onChange(e.target.value)}
        required={props.required}
      />
      <span className="field-error">{props.errore}</span>
    </div>
  );
}
