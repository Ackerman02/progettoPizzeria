"use client";
// Loader iniziale: pizza rotante + "Dal 1923", fade-out dopo 2s.
import { useEffect, useState } from "react";

export default function Loader() {
  const [fadeOut, setFadeOut] = useState(false);
  const [rimosso, setRimosso] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setFadeOut(true), 2000);
    return () => clearTimeout(t);
  }, []);

  if (rimosso) return null;

  return (
    <div
      id="loader"
      className={fadeOut ? "fade-out" : ""}
      aria-hidden="true"
      onTransitionEnd={() => setRimosso(true)}
    >
      <div className="loader-pizza">
        <div className="loader-ring" />
        <div className="loader-inner">
          <span className="loader-year">Dal 1923</span>
        </div>
      </div>
    </div>
  );
}
