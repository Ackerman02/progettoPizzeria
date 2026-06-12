"use client";
// Hero: titolo con stagger lettera-per-lettera, motto italic, parallax mousemove
// (solo desktop), scroll indicator. I dati testuali arrivano dalle impostazioni.
import { useEffect, useRef } from "react";
import type { ImpostazioniUI } from "@/lib/tipi";

export default function Hero({ impostazioni }: { impostazioni: ImpostazioniUI }) {
  const contentRef = useRef<HTMLDivElement>(null);

  // Parallax: sposta il contenuto di ±15px seguendo il mouse (disabilitato su touch).
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    const content = contentRef.current;
    if (!content) return;

    const MAX = 15;
    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      content.style.setProperty("--px", `${(((e.clientX - cx) / cx) * MAX).toFixed(2)}px`);
      content.style.setProperty("--py", `${(((e.clientY - cy) / cy) * MAX).toFixed(2)}px`);
    };
    document.addEventListener("mousemove", onMove, { passive: true });
    return () => document.removeEventListener("mousemove", onMove);
  }, []);

  // Split del titolo in lettere con delay progressivo per lo stagger.
  const titolo = impostazioni.nomePizzeria;
  const parole = titolo.split(" ");
  let delay = 0.4;
  const lettere: React.ReactNode[] = [];
  parole.forEach((parola, pi) => {
    for (const ch of parola) {
      const d = delay.toFixed(2);
      delay += 0.055;
      lettere.push(
        <span key={`${pi}-${lettere.length}`} className="letter" style={{ ["--delay" as any]: `${d}s` }}>
          {ch}
        </span>
      );
    }
    if (pi < parole.length - 1) {
      lettere.push(
        <span key={`space-${pi}`} className="word-space" aria-hidden="true">
          {" "}
        </span>
      );
    }
  });

  return (
    <section id="hero" className="hero" aria-label="Presentazione della pizzeria">
      <div className="hero-overlay" aria-hidden="true" />
      <div className="hero-content" ref={contentRef}>
        <p className="hero-eyebrow">Napoli · {impostazioni.indirizzo.split(",")[0]}</p>
        <h1 className="hero-title" aria-label={titolo}>
          {lettere}
        </h1>
        <p className="hero-motto">{impostazioni.motto}</p>
        <p className="hero-location">Napoli, dal 1923</p>
        <a href="#prenota" className="cta-button">
          <span>Prenota il tuo tavolo</span>
        </a>
      </div>
      <div className="scroll-indicator" aria-hidden="true">
        <div className="scroll-circle">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            width="18"
            height="18"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </div>
      </div>
    </section>
  );
}
