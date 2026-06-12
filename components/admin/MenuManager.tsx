"use client";
// Gestione del menù: tabs categoria, card prodotto, aggiungi/modifica/elimina.
import { useEffect, useMemo, useState } from "react";
import { CATEGORIE } from "@/lib/costanti";
import { formattaPrezzo } from "@/lib/tipi";
import type { ProdottoUI } from "@/lib/tipi";
import ProdottoForm, { DatiProdotto } from "./ProdottoForm";
import ConfirmModal from "./ConfirmModal";
import Toast, { ToastState } from "./Toast";

export default function MenuManager() {
  const [prodotti, setProdotti] = useState<ProdottoUI[]>([]);
  const [categoria, setCategoria] = useState(CATEGORIE[0].slug);
  const [formAperto, setFormAperto] = useState(false);
  const [inModifica, setInModifica] = useState<ProdottoUI | undefined>(undefined);
  const [daEliminare, setDaEliminare] = useState<ProdottoUI | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [caricamento, setCaricamento] = useState(true);

  const carica = async () => {
    setCaricamento(true);
    const res = await fetch("/api/menu?all=1");
    const dati = await res.json();
    setProdotti(Array.isArray(dati) ? dati : []);
    setCaricamento(false);
  };

  useEffect(() => {
    carica();
  }, []);

  const visibili = useMemo(
    () => prodotti.filter((p) => p.categoria === categoria),
    [prodotti, categoria]
  );

  const salva = async (dati: DatiProdotto) => {
    const metodo = dati.id ? "PUT" : "POST";
    const res = await fetch("/api/menu", {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dati),
    });
    if (res.ok) {
      setFormAperto(false);
      setInModifica(undefined);
      setToast({ messaggio: "✅ Salvato" });
      await carica();
    } else {
      setToast({ messaggio: "Errore durante il salvataggio", errore: true });
    }
  };

  const elimina = async (p: ProdottoUI) => {
    const res = await fetch(`/api/menu?id=${p.id}`, { method: "DELETE" });
    if (res.ok) {
      setToast({ messaggio: "🗑️ Prodotto eliminato" });
      setProdotti((l) => l.filter((x) => x.id !== p.id));
    } else {
      setToast({ messaggio: "Errore durante l'eliminazione", errore: true });
    }
    setDaEliminare(null);
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h1>Menù</h1>
          <p className="admin-sub">Gestisci i prodotti del menù</p>
        </div>
        <button
          className="btn btn-primario"
          onClick={() => {
            setInModifica(undefined);
            setFormAperto(true);
          }}
        >
          + Aggiungi pizza
        </button>
      </div>

      <div className="tabs">
        {CATEGORIE.map((c) => (
          <button
            key={c.slug}
            className={`tab ${categoria === c.slug ? "active" : ""}`}
            onClick={() => setCategoria(c.slug)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {caricamento ? (
        <p className="empty">Caricamento…</p>
      ) : visibili.length === 0 ? (
        <p className="empty">Nessun prodotto in questa categoria.</p>
      ) : (
        <div className="prodotti-grid">
          {visibili.map((p) => (
            <div key={p.id} className="prodotto-card">
              <div
                className="prodotto-foto"
                style={p.foto ? { backgroundImage: `url(${p.foto})` } : undefined}
              >
                {!p.foto && "🍕"}
              </div>
              <div className="prodotto-body">
                <div className="prodotto-nome">{p.nome}</div>
                <div className="prodotto-prezzo">{formattaPrezzo(p.prezzo)}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {p.mustTry && <span className="badge">Must Try</span>}
                  {!p.attivo && <span className="badge muted">Nascosto</span>}
                </div>
                <div className="prodotto-azioni">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setInModifica(p);
                      setFormAperto(true);
                    }}
                  >
                    ✏️ Modifica
                  </button>
                  <button className="btn btn-pericolo btn-sm" onClick={() => setDaEliminare(p)}>
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {formAperto && (
        <ProdottoForm
          iniziale={inModifica}
          onSalva={salva}
          onAnnulla={() => {
            setFormAperto(false);
            setInModifica(undefined);
          }}
        />
      )}

      {daEliminare && (
        <ConfirmModal
          titolo="Eliminare il prodotto?"
          messaggio={`"${daEliminare.nome}" verrà rimosso definitivamente dal menù.`}
          onAnnulla={() => setDaEliminare(null)}
          onConferma={() => elimina(daEliminare)}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
