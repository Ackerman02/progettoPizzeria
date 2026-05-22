/**
 * main.js — Entry point dell'applicazione
 * Gestisce: loader, cursor custom, nav scroll, hamburger,
 *           parallax hero, IntersectionObserver reveal
 * Pizzeria da Napoli
 */

/* initMenu, initBooking, initEmailJS sono globali — caricate come script separati in index.html */

/* ─────────────────────────────────────────────────────────────
   LOADER
   ───────────────────────────────────────────────────────────── */
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  setTimeout(() => {
    loader.classList.add('fade-out');
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
  }, 2000);
}

/* ─────────────────────────────────────────────────────────────
   CURSOR PERSONALIZZATO
   Abilitato solo su dispositivi con hover (non touch)
   ───────────────────────────────────────────────────────────── */
function initCursor() {
  if (window.matchMedia('(hover: none)').matches) return;

  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;
  let rafId  = null;

  /* Posizione immediata del dot; ring interpolato con lerp */
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    /* Dot segue immediatamente */
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  /* Il ring segue con lag via rAF */
  function animateRing() {
    /* Interpolazione lineare (lerp) con fattore 0.14 per il lag */
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;

    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';

    rafId = requestAnimationFrame(animateRing);
  }
  animateRing();

  /* Hover su elementi interattivi via delegation (funziona anche su elementi creati dinamicamente) */
  const SELETTORI = 'a, button, input, select, textarea, .filter-btn, .slot, .menu-card';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(SELETTORI)) document.body.classList.add('cursor-hovered');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(SELETTORI)) document.body.classList.remove('cursor-hovered');
  });

  /* Nasconde cursore quando il mouse esce dalla finestra */
  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  });
}

/* ─────────────────────────────────────────────────────────────
   NAV SCROLL
   ───────────────────────────────────────────────────────────── */
function initNavScroll() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const toggle = () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  };

  window.addEventListener('scroll', toggle, { passive: true });
  toggle(); /* Stato iniziale */
}

/* ─────────────────────────────────────────────────────────────
   HAMBURGER MENU
   ───────────────────────────────────────────────────────────── */
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const overlay   = document.getElementById('nav-overlay');
  const chiudi    = document.getElementById('overlay-close');
  if (!hamburger || !overlay) return;

  const apri = () => {
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', apri);
  chiudi?.addEventListener('click', close);

  /* Chiude anche cliccando un link nell'overlay */
  overlay.querySelectorAll('a').forEach(a => a.addEventListener('click', close));

  /* Chiude con Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) close();
  });
}

/* ─────────────────────────────────────────────────────────────
   HERO TITLE — split lettere per l'animazione stagger
   ───────────────────────────────────────────────────────────── */
function initHeroLetters() {
  const title = document.querySelector('.hero-title');
  if (!title) return;

  const testo     = title.textContent.trim();
  const parole    = testo.split(' ');
  let   delayBase = 0.4; /* delay iniziale dopo l'eyebrow */

  const html = parole.map((parola, pi) => {
    const lettere = [...parola].map(lettera => {
      const delay = delayBase.toFixed(2);
      delayBase  += 0.055;
      return `<span class="letter" style="--delay:${delay}s">${lettera}</span>`;
    }).join('');

    const spazio = pi < parole.length - 1
      ? '<span class="word-space" aria-hidden="true"> </span>'
      : '';
    return lettere + spazio;
  }).join('');

  title.innerHTML = html;
}

/* ─────────────────────────────────────────────────────────────
   PARALLAX HERO — mousemove
   Disabilitato su touch device (hover: none)
   ───────────────────────────────────────────────────────────── */
function initHeroParallax() {
  if (window.matchMedia('(hover: none)').matches) return;

  const content = document.querySelector('.hero-content');
  if (!content) return;

  const MAX = 15; /* max spostamento in px */

  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;

    const px = ((e.clientX - cx) / cx * MAX).toFixed(2) + 'px';
    const py = ((e.clientY - cy) / cy * MAX).toFixed(2) + 'px';

    content.style.setProperty('--px', px);
    content.style.setProperty('--py', py);
  }, { passive: true });
}

/* ─────────────────────────────────────────────────────────────
   INTERSECTION OBSERVER — reveal sezioni
   ───────────────────────────────────────────────────────────── */
function initReveal() {
  const elementi = document.querySelectorAll('[data-reveal]');
  if (elementi.length === 0) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
  );

  elementi.forEach(el => observer.observe(el));
}

/* ─────────────────────────────────────────────────────────────
   SMOOTH SCROLL — link ancora che saltano a sezione
   ───────────────────────────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id      = link.getAttribute('href').slice(1);
      const target  = id ? document.getElementById(id) : document.documentElement;
      if (!target) return;

      e.preventDefault();
      const navH = document.getElementById('nav')?.offsetHeight ?? 0;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ─────────────────────────────────────────────────────────────
   BOOTSTRAP APPLICAZIONE
   ───────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initEmailJS();
  initLoader();
  initCursor();
  initNavScroll();
  initHamburger();
  initHeroLetters();
  initHeroParallax();
  initReveal();
  initSmoothScroll();
  initMenu();
  initBooking();
});
