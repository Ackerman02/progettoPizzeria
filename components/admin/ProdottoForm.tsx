"use client";
// Form (in modale) per aggiungere o modificare un prodotto del menù.
// Gestisce l'upload foto con compressione client-side a ≤200KB.
import { useState } from "react";
import { CATEGORIE } from "@/lib/costanti";
import { comprimiImmagine } from "@/lib/immagine";
import type { ProdottoUI } from "@/lib/tipi";

export interface DatiProdotto {
  id?: string;
  nome: string;
  categoria: string;
  descrizione: string;
  ingredienti: string;
  prezzo: number;
  foto: string | null;
  mustTry: boolean;
  ordine: number;
  attivo: boolean;
}

export default function ProdottoForm({
  iniziale,
  onSalva,
  onAnnulla,
}: {
  iniziale?: ProdottoUI;
  onSalva: (dati: DatiProdotto) => Promise<void>;
  onAnnulla: () => void;
}) {
  const [d, setD] = useState<DatiProdotto>({
    id: iniziale?.id,
    nome: iniziale?.nome ?? "",
    categoria: iniziale?.categoria ?? CATEGORIE[0].slug,
    descrizione: iniziale?.descrizione ?? "",
    ingredienti: iniziale?.ingredienti ?? "",
    prezzo: iniziale?.prezzo ?? 0,
    foto: iniziale?.foto ?? null,
    mustTry: iniziale?.mustTry ?? false,
    ordine: iniziale?.ordine ?? 0,
    attivo: iniziale?.attivo ?? true,
  });
  const [salvataggio, setSalvataggio] = useState(false);
  const [compressione, setCompressione] = useState(false);

  const set = <K extends keyof DatiProdotto>(k: K, v: DatiProdotto[K]) =>
    setD((prev) => ({ ...prev, [k]: v }));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressione(true);
    try {
      const base64 = await comprimiImmagine(file);
      set("foto", base64);
    } finally {
      setCompressione(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvataggio(true);
    await onSalva(d);
    setSalvataggio(false);
  };

  return (
    <div className="modal-backdrop" onClick={onAnnulla}>
      <form className="modal-box" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{iniziale ? "Modifica prodotto" : "Aggiungi prodotto"}</h2>

        <div className="field-row">
          <div className="field">
            <label>Nome</label>
            <input value={d.nome} onChange={(e) => set("nome", e.target.value)} required />
          </div>
          <div className="field">
            <label>Categoria</label>
            <select value={d.categoria} onChange={(e) => set("categoria", e.target.value)}>
              {CATEGORIE.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label>Descrizione</label>
          <textarea value={d.descrizione} onChange={(e) => set("descrizione", e.target.value)} />
        </div>

        <div className="field">
          <label>Ingredienti (separati da virgola)</label>
          <textarea
            value={d.ingredienti}
            onChange={(e) => set("ingredienti", e.target.value)}
            placeholder="Pomodoro San Marzano, Fior di latte, Basilico"
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label>Prezzo (€)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={d.prezzo}
              onChange={(e) => set("prezzo", Number(e.target.value))}
              required
            />
          </div>
          <div className="field">
            <label>Ordine</label>
            <input
              type="number"
              value={d.ordine}
              onChange={(e) => set("ordine", Number(e.target.value))}
            />
          </div>
        </div>

        <div className="field">
          <label>Foto</label>
          <input type="file" accept="image/*" onChange={onFile} />
          {compressione && <span className="meta">Compressione in corso…</span>}
          {d.foto && (
            <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10 }}>
              {/* Anteprima della foto compressa */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={d.foto}
                alt="anteprima"
                style={{ width: 80, height: 60, objectFit: "cover", borderRadius: 8 }}
              />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("foto", null)}>
                Rimuovi
              </button>
            </div>
          )}
        </div>

        <div className="field-row">
          <div className="checkbox-row">
            <input
              id="mustTry"
              type="checkbox"
              checked={d.mustTry}
              onChange={(e) => set("mustTry", e.target.checked)}
            />
            <label htmlFor="mustTry">Badge "Must Try"</label>
          </div>
          <div className="checkbox-row">
            <input
              id="attivo"
              type="checkbox"
              checked={d.attivo}
              onChange={(e) => set("attivo", e.target.checked)}
            />
            <label htmlFor="attivo">Visibile sul sito</label>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onAnnulla}>
            Annulla
          </button>
          <button type="submit" className="btn btn-primario btn-sm" disabled={salvataggio || compressione}>
            {salvataggio ? "Salvataggio…" : "Salva"}
          </button>
        </div>
      </form>
    </div>
  );
}
