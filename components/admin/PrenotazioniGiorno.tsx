"use client";
// Lista delle prenotazioni di oggi (dashboard) con azioni inline.
import { useState } from "react";
import PrenotazioneItem, { PrenotazioneUI } from "./PrenotazioneItem";
import Toast, { ToastState } from "./Toast";

export default function PrenotazioniGiorno({ iniziali }: { iniziali: PrenotazioneUI[] }) {
  const [lista, setLista] = useState<PrenotazioneUI[]>(iniziali);
  const [toast, setToast] = useState<ToastState | null>(null);

  const cambioStato = async (id: string, stato: string) => {
    const res = await fetch("/api/prenotazioni", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stato }),
    });
    if (res.ok) {
      setLista((l) => l.map((p) => (p.id === id ? { ...p, stato } : p)));
      setToast({ messaggio: stato === "confermata" ? "✅ Confermata" : "Prenotazione rifiutata" });
    } else {
      setToast({ messaggio: "Errore durante l'aggiornamento", errore: true });
    }
  };

  const elimina = async (id: string) => {
    const res = await fetch(`/api/prenotazioni?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setLista((l) => l.filter((p) => p.id !== id));
      setToast({ messaggio: "🗑️ Eliminata" });
    } else {
      setToast({ messaggio: "Errore durante l'eliminazione", errore: true });
    }
  };

  if (lista.length === 0) {
    return <p className="empty">Nessuna prenotazione per oggi.</p>;
  }

  return (
    <>
      <div className="pren-list">
        {lista.map((p) => (
          <PrenotazioneItem key={p.id} pren={p} onCambioStato={cambioStato} onElimina={elimina} />
        ))}
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
