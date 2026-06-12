"use client";
// Navigazione: barra sticky che diventa scura+blur dopo 80px di scroll,
// hamburger con overlay full-screen su mobile.
import { useEffect, useState } from "react";
import type { ImpostazioniUI } from "@/lib/tipi";

export default function Nav({ impostazioni }: { impostazioni: ImpostazioniUI }) {
  const [scrolled, setScrolled] = useState(false);
  const [aperto, setAperto] = useState(false);

  // Classe .scrolled oltre gli 80px.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Blocca lo scroll del body quando l'overlay è aperto; chiude con Escape.
  useEffect(() => {
    document.body.style.overflow = aperto ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAperto(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [aperto]);

  return (
    <>
      <nav id="nav" className={scrolled ? "scrolled" : ""} aria-label="Navigazione principale">
        <div className="nav-container">
          <a href="#hero" className="nav-logo" aria-label="Pizzeria da Napoli — torna all'inizio">
            <span className="logo-text">PdN</span>
            <span className="logo-year">1923</span>
          </a>

          <button
            className={`hamburger ${aperto ? "active" : ""}`}
            aria-label="Apri menu di navigazione"
            aria-expanded={aperto}
            aria-controls="nav-overlay"
            onClick={() => setAperto((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>

          <ul className="nav-links" role="list">
            <li>
              <a href="#menu">Menù</a>
            </li>
            <li>
              <a href="#prenota">Prenota</a>
            </li>
            <li>
              <a href="#contatti">Contatti</a>
            </li>
          </ul>
        </div>
      </nav>

      <div
        id="nav-overlay"
        className={`nav-overlay ${aperto ? "open" : ""}`}
        aria-hidden={!aperto}
        role="dialog"
        aria-label="Menu di navigazione"
      >
        <button className="overlay-close" aria-label="Chiudi menu" onClick={() => setAperto(false)}>
          ✕
        </button>
        <ul className="overlay-links" role="list">
          <li>
            <a href="#menu" onClick={() => setAperto(false)}>
              Menù
            </a>
          </li>
          <li>
            <a href="#prenota" onClick={() => setAperto(false)}>
              Prenota
            </a>
          </li>
          <li>
            <a href="#contatti" onClick={() => setAperto(false)}>
              Contatti
            </a>
          </li>
        </ul>
        <div className="overlay-info">
          <p className="overlay-motto">{impostazioni.motto}</p>
          <p className="overlay-address">{impostazioni.indirizzo}</p>
        </div>
      </div>
    </>
  );
}
