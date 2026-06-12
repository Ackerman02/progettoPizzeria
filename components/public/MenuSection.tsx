"use client";
// Sezione menù: filtri categoria, griglia di card con flip 3D e badge Must Try,
// reveal on-scroll con stagger. Su touch il flip avviene al tap.
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProdottoUI } from "@/lib/tipi";
import { formattaPrezzo } from "@/lib/tipi";
import { CATEGORIE } from "@/lib/costanti";

export default function MenuSection({ prodotti }: { prodotti: ProdottoUI[] }) {
  // Mostra solo le categorie che hanno almeno un prodotto.
  const categorieDisponibili = useMemo(
    () => CATEGORIE.filter((c) => prodotti.some((p) => p.categoria === c.slug)),
    [prodotti]
  );

  const [categoria, setCategoria] = useState(categorieDisponibili[0]?.slug ?? "classiche");
  const items = useMemo(
    () => prodotti.filter((p) => p.categoria === categoria),
    [prodotti, categoria]
  );

  const gridRef = useRef<HTMLDivElement>(null);
  const isTouch = useRef(false);

  useEffect(() => {
    isTouch.current = window.matchMedia("(hover: none)").matches;
  }, []);

  // Reveal stagger delle card ad ogni cambio categoria.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(".menu-card"));

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    cards.forEach((c) => obs.observe(c));
    return () => obs.disconnect();
  }, [items]);

  return (
    <section id="menu" className="menu-section" aria-label="Il nostro menù">
      <div className="container">
        <header className="section-header" data-reveal>
          <p className="section-eyebrow">La nostra proposta</p>
          <h2 className="section-title">Il Menù</h2>
          <p className="section-subtitle">
            Ingredienti selezionati, impasto a lenta lievitazione 48h, forno a legna Stefano Ferrara.
          </p>
        </header>

        <div className="menu-filters" role="tablist" aria-label="Filtra per categoria">
          {categorieDisponibili.map((c) => (
            <button
              key={c.slug}
              className={`filter-btn ${categoria === c.slug ? "active" : ""}`}
              role="tab"
              aria-selected={categoria === c.slug}
              onClick={() => setCategoria(c.slug)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div id="menu-grid" className="menu-grid" role="tabpanel" aria-live="polite" ref={gridRef}>
          {items.length === 0 && <p className="menu-empty">Nessun prodotto in questa categoria.</p>}
          {items.map((item, i) => {
            const categoriaLabel =
              CATEGORIE.find((c) => c.slug === item.categoria)?.label ?? item.categoria;
            return (
              <article
                key={item.id}
                className="menu-card"
                style={{ ["--delay" as any]: `${i * 0.08}s` }}
                aria-label={item.nome}
                onClick={(e) => {
                  if (isTouch.current) e.currentTarget.classList.toggle("flipped");
                }}
              >
                <div className="card-inner">
                  {/* Fronte */}
                  <div className="card-front">
                    {item.foto && (
                      <div
                        className="card-photo"
                        style={{ backgroundImage: `url(${item.foto})` }}
                        aria-hidden="true"
                      />
                    )}
                    {item.mustTry && (
                      <span className="must-try-badge" aria-label="Consigliato">
                        Must Try
                      </span>
                    )}
                    <div>
                      <p className="card-category-tag">{categoriaLabel}</p>
                      <h3 className="card-name">{item.nome}</h3>
                      <p className="card-desc">{item.descrizione}</p>
                    </div>
                    <div className="card-footer">
                      <span className="card-price">{formattaPrezzo(item.prezzo)}</span>
                      <span className="card-flip-hint">ruota →</span>
                    </div>
                  </div>

                  {/* Retro */}
                  <div className="card-back" aria-hidden="true">
                    <p className="card-back-title">Ingredienti</p>
                    <h3>{item.nome}</h3>
                    <ul className="card-ingredients">
                      {item.ingredienti
                        .split(",")
                        .map((ing) => ing.trim())
                        .filter(Boolean)
                        .map((ing, k) => (
                          <li key={k}>{ing}</li>
                        ))}
                    </ul>
                    <p className="card-back-price">{formattaPrezzo(item.prezzo)}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
