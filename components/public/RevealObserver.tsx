"use client";
// Osserva tutti gli elementi [data-reveal] e aggiunge .visible quando entrano in viewport.
import { useEffect } from "react";

export default function RevealObserver() {
  useEffect(() => {
    const elementi = document.querySelectorAll("[data-reveal]");
    if (elementi.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );
    elementi.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return null;
}
