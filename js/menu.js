/**
 * menu.js — Dati del menù, rendering carte, logica filtri
 * Pizzeria da Napoli
 */

/* ─────────────────────────────────────────────────────────────
   DATI MENÙ
   Ogni voce: { nome, desc, prezzo, ingredienti[], mustTry? }
   ───────────────────────────────────────────────────────────── */
const MENU_DATA = {
  'pizze-classiche': [
    {
      nome: 'Margherita DOP',
      desc: "La classica per eccellenza. Semplice, perfetta, irriproducibile.",
      prezzo: '€ 8',
      ingredienti: ['Pomodoro San Marzano DOP', 'Fior di latte di Agerola', 'Basilico fresco', 'Olio EVO'],
      mustTry: true,
    },
    {
      nome: "Marinara 'e Napule",
      desc: "La pizza più antica: senza formaggio, solo l'essenza del pomodoro.",
      prezzo: '€ 6',
      ingredienti: ['Pomodoro San Marzano DOP', 'Aglio di Nubia', 'Origano selvatico', 'Olio EVO'],
    },
    {
      nome: 'Cosacca Antica',
      desc: "Ricetta del 1847, nata per onorare lo Zar Nicola II in visita a Napoli.",
      prezzo: '€ 8',
      ingredienti: ['Pomodoro San Marzano DOP', 'Pecorino romano stagionato', 'Basilico', 'Olio EVO'],
    },
    {
      nome: 'Regina Margherita',
      desc: "La nostra rivisitazione premium con i pomodorini del Piennolo del Vesuvio.",
      prezzo: '€ 10',
      ingredienti: ['Pomodorini del Piennolo DOP', 'Fior di latte', 'Parmigiano Reggiano 24 mesi', 'Basilico'],
    },
    {
      nome: 'Diavola Fumante',
      desc: "Per chi cerca il fuoco: salame piccante calabrese su base rossa intensa.",
      prezzo: '€ 11',
      ingredienti: ['Pomodoro San Marzano', 'Fior di latte', 'Salame piccante calabrese', 'Peperoncino di Calabria', 'Olio EVO'],
    },
  ],

  'pizze-speciali': [
    {
      nome: 'Montanara Fritta',
      desc: "L'impasto viene prima fritto e poi passato al forno: due cotture, un'unica magia.",
      prezzo: '€ 13',
      ingredienti: ['Impasto a 48h', 'Passata di pomodoro San Marzano', 'Fior di latte', 'Basilico', 'Parmigiano'],
      mustTry: true,
    },
    {
      nome: "Riccia col Cilento",
      desc: "La piccantezza della 'nduja incontra la dolcezza del provolone del Monaco.",
      prezzo: '€ 14',
      ingredienti: ["Nduja di Spilinga", 'Provolone del Monaco DOP', 'Friarielli di campo', 'Pomodoro datterino'],
    },
    {
      nome: 'Salsiccia e Friarielli',
      desc: "Il matrimonio più antico della cucina napoletana, sulla pizza.",
      prezzo: '€ 13',
      ingredienti: ['Salsiccia artigianale napoletana', 'Friarielli saltati in padella', 'Provola affumicata irpina', 'Aglio'],
    },
    {
      nome: 'Quattro Formaggi Vesuvio',
      desc: "Un vulcano di formaggi campani selezionati, con sentori tostati di noce.",
      prezzo: '€ 14',
      ingredienti: ['Fior di latte', 'Scamorza affumicata', 'Gorgonzola DOP', 'Parmigiano 24 mesi', 'Noci di Sorrento'],
    },
    {
      nome: "'O Rre 'e Napule",
      desc: "La pizza del re: tartufo nero estivo e porcini su velluto di patata.",
      prezzo: '€ 18',
      ingredienti: ['Crema di patate', 'Provola affumicata', 'Funghi porcini', 'Tartufo nero estivo', 'Prezzemolo'],
    },
  ],

  'fritti': [
    {
      nome: 'Cuoppo Misto',
      desc: "Il cono della felicità napoletana: assortimento di fritture del giorno.",
      prezzo: '€ 9',
      ingredienti: ['Montanarine al pomodoro', 'Crocchè di patate', 'Zeppoline salate', 'Piennolo fritto'],
      mustTry: true,
    },
    {
      nome: 'Montanarine al Ragù',
      desc: "Dischetti di pizza fritta con il ragù lento di quattro ore e ricotta.",
      prezzo: '€ 8',
      ingredienti: ['Impasto pizza', 'Ragù napoletano (4h)', 'Ricotta di bufala', 'Basilico'],
    },
    {
      nome: "Crocchè 'e Patate",
      desc: "Croccanti fuori, filanti dentro: patate e fior di latte in armonia.",
      prezzo: '€ 6',
      ingredienti: ['Patate di Avellino', 'Fior di latte filante', 'Uova', 'Prezzemolo', 'Panatura dorata'],
    },
    {
      nome: 'Frittatina di Pasta',
      desc: "Pasta al ragù fritta in pastella: il simbolo della street food partenopea.",
      prezzo: '€ 5',
      ingredienti: ['Pasta mista', 'Ragù napoletano', 'Besciamella', 'Provola', 'Pastella croccante'],
    },
    {
      nome: 'Zeppola Salata',
      desc: "Pasta di pizza soffice e fritta, farcita con ricotta fresca e cicoli.",
      prezzo: '€ 6',
      ingredienti: ['Pasta di pizza 48h', 'Ricotta di bufala fresca', 'Cicoli di maiale', 'Pepe nero'],
    },
  ],

  'dolci': [
    {
      nome: 'Sfogliatella Riccia',
      desc: "Ventidue strati di pasta sfoglia sottilissima con ricotta di bufala e cedro.",
      prezzo: '€ 4',
      ingredienti: ['Pasta sfoglia artigianale', 'Ricotta di bufala', 'Semolino', 'Cedro candito', 'Cannella'],
    },
    {
      nome: 'Babà al Rum',
      desc: "Inzuppato con cura per ore nel rum jamaicano artigianale. Servito con panna.",
      prezzo: '€ 5',
      ingredienti: ['Lievitato artigianale', 'Rum Jamaica invecchiato', 'Sciroppo di zucchero', 'Panna montata'],
      mustTry: true,
    },
    {
      nome: 'Pastiera Napoletana',
      desc: "La torta della Pasqua napoletana, disponibile tutto l'anno solo da noi.",
      prezzo: '€ 4.50',
      ingredienti: ['Frolla al burro', 'Grano cotto', 'Ricotta di pecora', 'Fiori d\'arancio', 'Aromi citrus'],
    },
    {
      nome: 'Struffoli di Nonna',
      desc: "Piccole sfere di pasta fritta con miele di castagno e confettini colorati.",
      prezzo: '€ 5',
      ingredienti: ['Farina 00', 'Uova biologiche', 'Miele di castagno campano', 'Confettini colorati', 'Buccia di limone'],
    },
    {
      nome: 'Delizia al Limone',
      desc: "Pan di spagna soffice, crema al limone di Sorrento, glassa candida al limoncello.",
      prezzo: '€ 5',
      ingredienti: ['Pan di Spagna', 'Crema pasticcera al limone IGP', 'Limoncello artigianale', 'Glassa bianca'],
    },
  ],

  'bevande': [
    {
      nome: 'Limoncello Artigianale',
      desc: "Fatto in casa con limoni di Sorrento IGP. Servito ghiacciato al bicchierino.",
      prezzo: '€ 4',
      ingredienti: ['Limoni Sorrento IGP', 'Alcol neutro', 'Zucchero di canna', 'Acqua oligominerale'],
    },
    {
      nome: 'Birra Artigianale Vesuvio',
      desc: "Ambrata locale con note di caramello e luppolo equilibrato. Non filtrata.",
      prezzo: '€ 6',
      ingredienti: ['Malto d\'orzo campano', 'Luppolo Cascade', 'Lievito artigianale', 'Acqua del Vesuvio'],
    },
    {
      nome: 'Acqua San Pellegrino',
      desc: "Naturale o frizzante, nel classico formato da 75cl.",
      prezzo: '€ 2.50',
      ingredienti: ['Acqua minerale naturale (75cl)', 'oppure frizzante (75cl)'],
    },
    {
      nome: 'Vino della Casa',
      desc: "Aglianico del Vesuvio rosso o Greco di Tufo bianco. Selezione stagionale.",
      prezzo: '€ 5',
      ingredienti: ['Aglianico del Vesuvio DOC (rosso)', 'oppure Greco di Tufo DOCG (bianco)', 'Calice da 15cl'],
    },
    {
      nome: 'Aranciata Amara',
      desc: "Rossa siciliana artigianale, estratta a freddo, leggermente amara e profumata.",
      prezzo: '€ 3',
      ingredienti: ['Succo di arancia rossa 30%', 'Acqua', 'Zucchero di canna', 'Estratti naturali'],
    },
  ],
};

/* ─────────────────────────────────────────────────────────────
   RENDER
   ───────────────────────────────────────────────────────────── */

/**
 * Costruisce l'HTML di una singola card del menù.
 * La card ha fronte (nome/desc/prezzo) e retro (ingredienti) per il flip 3D.
 */
function buildCard(item, index, categoria) {
  const mustTryHtml = item.mustTry
    ? '<span class="must-try-badge" aria-label="Consigliato">Must Try</span>'
    : '';

  const ingredientiHtml = item.ingredienti
    .map(i => `<li>${i}</li>`)
    .join('');

  /* delay progressivo per lo stagger reveal */
  const delay = `${index * 0.08}s`;

  return `
    <article class="menu-card" style="--delay: ${delay}"
             aria-label="${item.nome}">
      <div class="card-inner">

        <!-- Fronte -->
        <div class="card-front">
          ${mustTryHtml}
          <div>
            <p class="card-category-tag">${categoria.replace('-', ' ')}</p>
            <h3 class="card-name">${item.nome}</h3>
            <p class="card-desc">${item.desc}</p>
          </div>
          <div class="card-footer">
            <span class="card-price">${item.prezzo}</span>
            <span class="card-flip-hint">ruota →</span>
          </div>
        </div>

        <!-- Retro (ingredienti) -->
        <div class="card-back" aria-hidden="true">
          <p class="card-back-title">Ingredienti</p>
          <h3>${item.nome}</h3>
          <ul class="card-ingredients">${ingredientiHtml}</ul>
          <p class="card-back-price">${item.prezzo}</p>
        </div>

      </div>
    </article>`;
}

/**
 * Svuota e ripopola il grid con le carte della categoria selezionata.
 */
function renderCategoria(categoria) {
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  const items = MENU_DATA[categoria] ?? [];

  grid.innerHTML = items
    .map((item, i) => buildCard(item, i, categoria))
    .join('');

  /* Su touch device: flip al tap invece che all'hover */
  if (window.matchMedia('(hover: none)').matches) {
    grid.querySelectorAll('.menu-card').forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
    });
  }

  /* Avvia l'IntersectionObserver sulle card appena create */
  observeCards();
}

/* ─────────────────────────────────────────────────────────────
   INTERSECTION OBSERVER — reveal stagger carte
   ───────────────────────────────────────────────────────────── */
let cardObserver = null;

function observeCards() {
  if (cardObserver) cardObserver.disconnect();

  cardObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          cardObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.menu-card').forEach(card => {
    cardObserver.observe(card);
  });
}

/* ─────────────────────────────────────────────────────────────
   INIT
   ───────────────────────────────────────────────────────────── */
function initMenu() {
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      /* Aggiorna aria e classe active */
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      renderCategoria(btn.dataset.category);
    });
  });

  /* Render iniziale */
  renderCategoria('pizze-classiche');
}
