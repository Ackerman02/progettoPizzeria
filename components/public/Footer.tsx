// Footer: dati letti dalle impostazioni (server component, nessuna interattività).
import type { ImpostazioniUI } from "@/lib/tipi";

export default function Footer({ impostazioni }: { impostazioni: ImpostazioniUI }) {
  // Estrae il numero per il link tel: rimuovendo spazi e separatori.
  const telLink = impostazioni.telefono.replace(/[^\d+]/g, "");
  const annoCorrente = new Date().getFullYear();

  return (
    <footer id="contatti" className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <p className="footer-logo">PdN 1923</p>
            <p className="footer-motto">{impostazioni.motto}</p>
            <p className="footer-desc">
              Pizza napoletana autentica, dal cuore di Napoli al tuo tavolo dal 1923.
            </p>
          </div>

          <div className="footer-info">
            <h3>Dove siamo</h3>
            <address>{impostazioni.indirizzo}</address>
            <p className="footer-contacts">
              <a href={`tel:${telLink}`}>{impostazioni.telefono}</a>
              <a href={`mailto:${impostazioni.email}`}>{impostazioni.email}</a>
            </p>
          </div>

          <div className="footer-hours">
            <h3>Orari</h3>
            <dl className="hours-list">
              <div className="hours-row">
                <dt>Pranzo</dt>
                <dd>{impostazioni.orarioPranzo}</dd>
              </div>
              <div className="hours-row">
                <dt>Cena</dt>
                <dd>{impostazioni.orarioCena}</dd>
              </div>
              <div className="hours-row">
                <dt>Chiusura</dt>
                <dd>{impostazioni.giornoChiusura}</dd>
              </div>
            </dl>
          </div>

          <div className="footer-social">
            <h3>Seguici</h3>
            <div className="social-links">
              <a href="#" aria-label="Seguici su Instagram" className="social-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a href="#" aria-label="Seguici su Facebook" className="social-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a href="#" aria-label="Valutaci su TripAdvisor" className="social-link">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="22" height="22" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </a>
            </div>
            <a href="#prenota" className="footer-cta">
              Prenota ora →
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            {impostazioni.nomePizzeria} © 1923–{annoCorrente} · {impostazioni.indirizzo} · P.IVA
            00000000000
          </p>
        </div>
      </div>
    </footer>
  );
}
