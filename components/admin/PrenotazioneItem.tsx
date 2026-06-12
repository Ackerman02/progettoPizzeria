"use client";
// Riga di una prenotazione con azioni Conferma / Rifiuta / Elimina.
// Riusata dalla dashboard e dalla pagina prenotazioni.
import { useState } from "react";
import ConfirmModal from "./ConfirmModal";

export interface PrenotazioneUI {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  data: string;
  ora: string;
  persone: number;
  note?: string | null;
  stato: string;
}

const STATO_LABEL: Record<string, string> = {
  attesa: "In attesa",
  confermata: "Confermata",
  rifiutata: "Rifiutata",
};

export default function PrenotazioneItem({
  pren,
  onCambioStato,
  onElimina,
  mostraData = false,
}: {
  pren: PrenotazioneUI;
  onCambioStato: (id: string, stato: string) => Promise<void>;
  onElimina: (id: string) => Promise<void>;
  mostraData?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [conferEliminazione, setConfermaEliminazione] = useState(false);

  const cambia = async (stato: string) => {
    setBusy(true);
    await onCambioStato(pren.id, stato);
    setBusy(false);
  };

  return (
    <div className="pren-row">
      <div className="pren-info">
        <strong>
          {pren.nome} {pren.cognome} · {pren.persone} {pren.persone === 1 ? "persona" : "persone"}
        </strong>
        <span className="meta">
          {mostraData ? `${pren.data} · ` : ""}
          🕐 {pren.ora} · 📞 {pren.telefono} · ✉️ {pren.email}
        </span>
        {pren.note && <span className="meta">📝 {pren.note}</span>}
      </div>

      <div className="pren-azioni">
        <span className={`stato-pill stato-${pren.stato}`}>{STATO_LABEL[pren.stato] ?? pren.stato}</span>
        {pren.stato !== "confermata" && (
          <button className="btn btn-successo btn-sm" disabled={busy} onClick={() => cambia("confermata")}>
            ✅ Conferma
          </button>
        )}
        {pren.stato !== "rifiutata" && (
          <button className="btn btn-pericolo btn-sm" disabled={busy} onClick={() => cambia("rifiutata")}>
            ❌ Rifiuta
          </button>
        )}
        <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setConfermaEliminazione(true)}>
          🗑️
        </button>
      </div>

      {conferEliminazione && (
        <ConfirmModal
          titolo="Eliminare la prenotazione?"
          messaggio={`La prenotazione di ${pren.nome} ${pren.cognome} verrà eliminata definitivamente.`}
          onAnnulla={() => setConfermaEliminazione(false)}
          onConferma={async () => {
            setConfermaEliminazione(false);
            setBusy(true);
            await onElimina(pren.id);
            setBusy(false);
          }}
        />
      )}
    </div>
  );
}
