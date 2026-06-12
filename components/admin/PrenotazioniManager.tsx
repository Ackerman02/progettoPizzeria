"use client";
// Gestione prenotazioni: selettore data, occupazione slot X/totale, blocco slot,
// filtro per stato e azioni su ogni prenotazione (conferma/rifiuta/elimina).
import { useCallback, useEffect, useMemo, useState } from "react";
import PrenotazioneItem, { PrenotazioneUI } from "./PrenotazioneItem";
import Toast, { ToastState } from "./Toast";

interface SlotInfo {
  ora: string;
  occupati: number;
  rimanenti: number;
  pieno: boolean;
  bloccato: boolean;
}

const STATI = [
  { v: "tutte", label: "Tutte" },
  { v: "attesa", label: "In attesa" },
  { v: "confermata", label: "Confermate" },
  { v: "rifiutata", label: "Rifiutate" },
];

function oggiISO(): string {
  const o = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${o.getFullYear()}-${pad(o.getMonth() + 1)}-${pad(o.getDate())}`;
}

export default function PrenotazioniManager() {
  const [data, setData] = useState(oggiISO());
  const [prenotazioni, setPrenotazioni] = useState<PrenotazioneUI[]>([]);
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [postiTotali, setPostiTotali] = useState(60);
  const [filtro, setFiltro] = useState("tutte");
  const [toast, setToast] = useState<ToastState | null>(null);

  const carica = useCallback(async () => {
    const [prenRes, dispRes] = await Promise.all([
      fetch(`/api/prenotazioni?data=${data}`),
      fetch(`/api/prenotazioni/disponibilita?data=${data}`),
    ]);
    const pren = await prenRes.json();
    const disp = await dispRes.json();
    setPrenotazioni(Array.isArray(pren) ? pren : []);
    setSlots(disp.slot ?? []);
    if (disp.postiTotali) setPostiTotali(disp.postiTotali);
  }, [data]);

  useEffect(() => {
    carica();
  }, [carica]);

  const visibili = useMemo(
    () => (filtro === "tutte" ? prenotazioni : prenotazioni.filter((p) => p.stato === filtro)),
    [prenotazioni, filtro]
  );

  const cambioStato = async (id: string, stato: string) => {
    const res = await fetch("/api/prenotazioni", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stato }),
    });
    if (res.ok) {
      setPrenotazioni((l) => l.map((p) => (p.id === id ? { ...p, stato } : p)));
      setToast({ messaggio: stato === "confermata" ? "✅ Confermata" : "Prenotazione rifiutata" });
      carica();
    } else {
      setToast({ messaggio: "Errore durante l'aggiornamento", errore: true });
    }
  };

  const elimina = async (id: string) => {
    const res = await fetch(`/api/prenotazioni?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setPrenotazioni((l) => l.filter((p) => p.id !== id));
      setToast({ messaggio: "🗑️ Eliminata" });
      carica();
    } else {
      setToast({ messaggio: "Errore durante l'eliminazione", errore: true });
    }
  };

  const toggleBlocco = async (slot: SlotInfo) => {
    if (slot.bloccato) {
      await fetch(`/api/slot-bloccati?data=${data}&ora=${slot.ora}`, { method: "DELETE" });
      setToast({ messaggio: "🔓 Slot sbloccato" });
    } else {
      await fetch("/api/slot-bloccati", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data, ora: slot.ora }),
      });
      setToast({ messaggio: "🔒 Slot bloccato" });
    }
    carica();
  };

  return (
    <>
      <h1>Prenotazioni</h1>
      <p className="admin-sub">Gestisci le prenotazioni e la disponibilità degli slot</p>

      <div className="field" style={{ maxWidth: 240 }}>
        <label>Data</label>
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </div>

      <h2>Occupazione slot</h2>
      <div className="slot-occ-grid">
        {slots.map((s) => (
          <div key={s.ora} className={`slot-occ ${s.bloccato ? "bloccato" : ""}`}>
            <div className="ora">{s.ora}</div>
            <div className="occ">
              {s.occupati}/{postiTotali}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => toggleBlocco(s)}>
              {s.bloccato ? "🔓 Sblocca" : "🔒 Blocca"}
            </button>
          </div>
        ))}
      </div>

      <h2>Prenotazioni del {data}</h2>
      <div className="filtri-stato">
        {STATI.map((s) => (
          <button
            key={s.v}
            className={`tab ${filtro === s.v ? "active" : ""}`}
            onClick={() => setFiltro(s.v)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {visibili.length === 0 ? (
        <p className="empty">Nessuna prenotazione per questo filtro.</p>
      ) : (
        <div className="pren-list">
          {visibili.map((p) => (
            <PrenotazioneItem key={p.id} pren={p} onCambioStato={cambioStato} onElimina={elimina} />
          ))}
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
