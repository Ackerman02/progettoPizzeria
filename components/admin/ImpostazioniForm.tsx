"use client";
// Form impostazioni generali della pizzeria. Carica i dati correnti e salva via PUT.
import { useEffect, useState } from "react";
import type { ImpostazioniUI } from "@/lib/tipi";
import Toast, { ToastState } from "./Toast";

const CAMPI: { k: keyof ImpostazioniUI; label: string; type?: string }[] = [
  { k: "nomePizzeria", label: "Nome pizzeria" },
  { k: "motto", label: "Motto" },
  { k: "indirizzo", label: "Indirizzo" },
  { k: "telefono", label: "Telefono" },
  { k: "email", label: "Email", type: "email" },
  { k: "orarioPranzo", label: "Orario pranzo" },
  { k: "orarioCena", label: "Orario cena" },
  { k: "giornoChiusura", label: "Giorno di chiusura" },
  { k: "postiTotali", label: "Posti totali", type: "number" },
];

export default function ImpostazioniForm() {
  const [imp, setImp] = useState<ImpostazioniUI | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [salvataggio, setSalvataggio] = useState(false);

  useEffect(() => {
    fetch("/api/impostazioni")
      .then((r) => r.json())
      .then(setImp);
  }, []);

  if (!imp) return <p className="empty">Caricamento…</p>;

  const set = (k: keyof ImpostazioniUI, v: string) =>
    setImp((prev) => (prev ? { ...prev, [k]: k === "postiTotali" ? Number(v) : v } : prev));

  const salva = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvataggio(true);
    const res = await fetch("/api/impostazioni", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(imp),
    });
    setSalvataggio(false);
    setToast(
      res.ok
        ? { messaggio: "✅ Salvato" }
        : { messaggio: "Errore durante il salvataggio", errore: true }
    );
  };

  return (
    <>
      <h1>Impostazioni</h1>
      <p className="admin-sub">Dati mostrati anche sul sito pubblico</p>

      <form className="card" onSubmit={salva} style={{ maxWidth: 640 }}>
        {CAMPI.map((c) => (
          <div className="field" key={c.k}>
            <label>{c.label}</label>
            <input
              type={c.type ?? "text"}
              value={imp[c.k] as string | number}
              onChange={(e) => set(c.k, e.target.value)}
            />
          </div>
        ))}
        <button type="submit" className="btn btn-primario" disabled={salvataggio}>
          {salvataggio ? "Salvataggio…" : "Salva impostazioni"}
        </button>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
