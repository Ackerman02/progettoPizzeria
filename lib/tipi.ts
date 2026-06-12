// Tipi condivisi tra server e client (forme serializzabili, prezzo come number).

export interface ProdottoUI {
  id: string;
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

export interface ImpostazioniUI {
  id: string;
  nomePizzeria: string;
  motto: string;
  indirizzo: string;
  telefono: string;
  email: string;
  orarioPranzo: string;
  orarioCena: string;
  giornoChiusura: string;
  postiTotali: number;
}

// Formatta un prezzo numerico in stringa "€ 8" / "€ 4.50".
export function formattaPrezzo(prezzo: number): string {
  const intero = Number.isInteger(prezzo);
  return `€ ${intero ? prezzo.toString() : prezzo.toFixed(2)}`;
}
