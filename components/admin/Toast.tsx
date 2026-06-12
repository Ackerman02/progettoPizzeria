"use client";
// Toast di feedback ("✅ Salvato"). Si auto-nasconde dopo 2.5s.
import { useEffect } from "react";

export interface ToastState {
  messaggio: string;
  errore?: boolean;
}

export default function Toast({
  toast,
  onClose,
}: {
  toast: ToastState | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  return <div className={`toast ${toast.errore ? "errore" : ""}`}>{toast.messaggio}</div>;
}
