"use client";
// Pagina di login admin. Se già autenticato il layout protetto gestisce l'accesso;
// qui inviamo le credenziali a /api/admin-login e in caso di successo andiamo alla dashboard.
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errore, setErrore] = useState("");
  const [invio, setInvio] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrore("");
    setInvio(true);
    try {
      const res = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setErrore(b.errore ?? "Email o password non corretti");
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setErrore("Errore di rete. Riprova.");
    } finally {
      setInvio(false);
    }
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="admin-brand">🍕 Pizzeria da Napoli</div>
        <p className="admin-sub" style={{ textAlign: "center" }}>
          Accedi al pannello di gestione
        </p>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <p className="login-err">{errore}</p>

        <button type="submit" className="btn btn-primario" style={{ width: "100%" }} disabled={invio}>
          {invio ? "Accesso…" : "Accedi"}
        </button>
      </form>
    </div>
  );
}
