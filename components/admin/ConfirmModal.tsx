"use client";
// Modale di conferma generica, usata prima di ogni eliminazione.
export default function ConfirmModal({
  titolo,
  messaggio,
  onConferma,
  onAnnulla,
  testoConferma = "Elimina",
}: {
  titolo: string;
  messaggio: string;
  onConferma: () => void;
  onAnnulla: () => void;
  testoConferma?: string;
}) {
  return (
    <div className="modal-backdrop" onClick={onAnnulla}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h2>{titolo}</h2>
        <p>{messaggio}</p>
        <div className="modal-actions">
          <button className="btn btn-ghost btn-sm" onClick={onAnnulla}>
            Annulla
          </button>
          <button className="btn btn-pericolo btn-sm" onClick={onConferma}>
            {testoConferma}
          </button>
        </div>
      </div>
    </div>
  );
}
