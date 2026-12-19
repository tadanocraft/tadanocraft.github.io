"use strict";

/* ==========================================================================
   1. CONFIGURATION STUDIO, MODÈLES 3D & LISTE EXPRESS RÉALISATIONS
   ========================================================================== */
const STUDIO_CONFIG = {
  // Script Google Apps Script (Devis + Commandes)
  urlGoogleScript:
    "https://script.google.com/macros/s/AKfycbxN9xbn4fy66dGJVV_KyI3ezns0fs4T6lvamwU_1IKBDD27Fbd6LP-UH8YbtuPkVTKa8w/exec",
  // Flux Instagram Behold.so
  urlBeholdFeed: "https://feeds.behold.so/7axuN4we2Mc4uPPQrSop",
};

window.STUDIO_CONFIG = STUDIO_CONFIG;

// Carrousel 3D de la page d'accueil (ajoute une ligne pour un nouveau fichier .glb)
// contact : type pré-sélectionné par « Demander un devis » (design, impression3d, plv, autre)
const MODELS_3D = [
  {
    src: "media/3d/plaquette tadano v2.glb",
    title: "Plaquette Tadano Craft",
    alt: "Plaquette Tadano Craft — Modèle 3D interactif",
    contact: "impression3d",
  },
  {
    src: "media/3d/Jacob Haute Coiffure_Présentoir-02.glb",
    title: "Présentoir Jacob Haute Coiffure",
    alt: "Présentoir 3D personnalisé Jacob Haute Coiffure — Tadano Craft",
    contact: "plv",
  },
];

// Liste express « Mes réalisations » : 1 ligne = 1 photo dans la galerie !
// Dossier par défaut : media/images/realisations/
// featured: true → affichée aussi dans « Réalisations récentes » sur l'accueil (4 max)
// contact : type pré-sélectionné par « Demander un projet similaire »
//           (par défaut : design pour « Design 2D », impression3d sinon)
const REALISATIONS_PORTFOLIO = [
  {
    file: "Pierret_Camionette.webp",
    title: "Lettrage utilitaire — Pierret",
    cat: "Design 2D",
    alt: "Design graphique et lettrage publicitaire sur camionnette Pierret — Tadano Craft",
    featured: true,
  },
  {
    file: "JHC_Chevalet.webp",
    title: "Chevalet QR de prise de RDV — Jacob Haute Coiffure",
    cat: "Impression 3D",
    alt: "Présentoir comptoir imprimé en 3D avec QR code prise de RDV — Tadano Craft Charleroi",
    featured: true,
    contact: "plv",
  },
  {
    file: "boite-refermable.webp",
    title: "Boîte de rangement texturée",
    cat: "Impression 3D",
    alt: "Conception et impression 3D d'une boîte refermable sur mesure — Tadano Craft",
    featured: true,
  },
  {
    file: "Print-my-car.webp",
    title: "Plaque déco en relief — Print My Car",
    cat: "Impression 3D",
    alt: "Modélisation et impression 3D automobile Print My Car — Tadano Craft",
    featured: true,
  },
  {
    file: "pot-de-pates-orange.webp",
    title: "Pot de rangement sur mesure (orange)",
    cat: "Impression 3D",
    alt: "Pot de rangement alimentaire orange conçu et imprimé en 3D — Tadano Craft Charleroi",
  },
  {
    file: "pot-de-pates-vert.webp",
    title: "Pot de rangement sur mesure (vert)",
    cat: "Impression 3D",
    alt: "Pot de rangement alimentaire vert conçu et imprimé en 3D — Tadano Craft Charleroi",
  },
  {
    file: "Tadano-Craft_Porte-cle.webp",
    title: "Porte-clés bicolore Tadano Craft",
    cat: "Impression 3D",
    alt: "Porte-clés personnalisé imprimé en 3D aux couleurs Tadano Craft",
  },
  {
    file: "ventilation.webp",
    title: "Grille de ventilation technique",
    cat: "Impression 3D",
    alt: "Pièce de ventilation technique conçue et imprimée en 3D sur mesure — Tadano Craft",
  },
  {
    file: "Grand-Visuel-Noel.webp",
    title: "Habillage de vitrine grand format — Noël",
    cat: "Design 2D",
    alt: "Création graphique grand format édition Noël — Tadano Craft",
  },
];

/* ==========================================================================
   2. VALIDATION INTERACTIVE & FILTRE ANTI-TROLL (PARTAGÉ STUDIO + BOUTIQUE)
   ========================================================================== */
const MOTS_INTERDITS = [
  "caca",
  "pipi",
  "merde",
  "putain",
  "connard",
  "connasse",
  "salope",
  "encule",
  "bite",
  "couille",
  "fdp",
  "ntm",
  "fuck",
  "shit",
  "bitch",
  "azer",
  "azerty",
  "qsdf",
  "wxcv",
];

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const FORBIDDEN_REGEX = new RegExp(
  `(^|[^a-z0-9])(${MOTS_INTERDITS.join("|")})([^a-z0-9]|$)`,
);

function containsForbiddenWord(str) {
  return FORBIDDEN_REGEX.test(normalizeText(str));
}

function setFieldError(input, message) {
  if (!input) return;
  const group = input.closest(".form-group") || input.parentElement;
  let errEl = group.querySelector(".form-error");

  if (message) {
    input.classList.add("is-invalid");
    if (!errEl) {
      errEl = document.createElement("p");
      errEl.className = "form-error";
      group.appendChild(errEl);
    }
    errEl.textContent = message;
  } else {
    input.classList.remove("is-invalid");
    if (errEl) errEl.remove();
  }
}

const TadanoValidator = {
  validateEmail(input) {
    const val = (input.value || "").trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(val)) {
      setFieldError(
        input,
        "Veuillez saisir une adresse e-mail valide (ex: nom@domaine.be).",
      );
      return false;
    }
    setFieldError(input, "");
    return true;
  },

  validatePhone(input, required = false) {
    const val = (input.value || "").trim();
    if (!val && !required) {
      setFieldError(input, "");
      return true;
    }
    const digitsOnly = val.replace(/\D/g, "");
    const phoneRegex = /^[0-9+\s./()-]+$/;
    if (
      !phoneRegex.test(val) ||
      digitsOnly.length < 8 ||
      digitsOnly.length > 15
    ) {
      setFieldError(
        input,
        "Veuillez saisir un numéro de téléphone valide (ex: 0470 12 34 56).",
      );
      return false;
    }
    setFieldError(input, "");
    return true;
  },

  validateName(input) {
    const val = (input.value || "").trim();
    if (val.length < 2 || !/[a-zA-ZÀ-ÿ]{2,}/.test(val)) {
      setFieldError(input, "Veuillez indiquer votre nom et prénom.");
      return false;
    }
    if (containsForbiddenWord(val)) {
      setFieldError(input, "Merci d'indiquer un nom valide.");
      return false;
    }
    setFieldError(input, "");
    return true;
  },

  validateText(input, minLength = 5) {
    const val = (input.value || "").trim();
    if (val.length < minLength) {
      setFieldError(
        input,
        `Veuillez préciser un peu plus (${minLength} caractères minimum).`,
      );
      return false;
    }
    if (containsForbiddenWord(val)) {
      setFieldError(input, "Merci d'utiliser un langage approprié.");
      return false;
    }
    setFieldError(input, "");
    return true;
  },
};

window.TadanoValidator = TadanoValidator;

// Champ piège anti-robots (« honeypot ») : invisible pour les humains, les
// robots le remplissent. Il n'est jamais envoyé au script Apps Script.
const HONEYPOT_FIELD = "site_web";

const TadanoSpamGuard = {
  isBot(form) {
    return Boolean(form.elements[HONEYPOT_FIELD]?.value.trim());
  },
  clean(formData) {
    formData.delete(HONEYPOT_FIELD);
    return formData;
  },
};

window.TadanoSpamGuard = TadanoSpamGuard;

// Référence de commande unique : TC-AAMMJJ-1234 (date + 4 chiffres)
function createOrderReference() {
  const now = new Date();
  const datePart = [now.getFullYear() % 100, now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("");
  const randomPart = String(Math.floor(1000 + Math.random() * 9000));
  return `TC-${datePart}-${randomPart}`;
}

window.createOrderReference = createOrderReference;

/* ==========================================================================
   3. COMPOSANT HEADER UNIQUE (<tadano-header>)
   ========================================================================== */
class TadanoHeader extends HTMLElement {
  connectedCallback() {
    const inPages = window.location.pathname.includes("/pages/");
    const base = inPages ? "../" : "";
    const pagesBase = inPages ? "" : "pages/";

    const isBoutique = window.location.pathname.includes("boutique.html");
    // Le formulaire de contact n'existe que sur l'accueil
    const isHome = !inPages;

    const ctaHtml = isHome
      ? `<button type="button" class="site-navbar__cta" data-modal-open="modalContact">Contact</button>`
      : `<a href="${base}index.html#sur-mesure" class="site-navbar__cta">Contact</a>`;

    this.innerHTML = `
      <nav class="site-navbar" aria-label="Navigation principale">
        <div class="site-navbar__inner">
          <a href="${base}index.html" class="site-navbar__brand" aria-label="Accueil Tadano Craft">
            <img
              src="${base}media/images/identite/tranche1.webp"
              alt="Tadano Craft"
              width="90"
              height="48"
              class="site-navbar__logo"
            />
          </a>
          <div class="site-navbar__links">
            <a href="${base}index.html" class="site-navbar__link ${isHome ? "is-active" : ""}">Studio</a>
            <a href="${pagesBase}boutique.html" class="site-navbar__link ${isBoutique ? "is-active" : ""}">
              <svg class="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span>Boutique</span>
            </a>
            ${ctaHtml}
          </div>
        </div>
      </nav>
    `;
  }
}

customElements.define("tadano-header", TadanoHeader);

/* ==========================================================================
   4. GESTION DES MODALES, LIGHTBOX & VERROUILLAGE SCROLL (MOBILE + PC)
   ========================================================================== */
const overlayStack = [];
let ignoreNextPopState = false;

function removeFromStack(name) {
  const idx = overlayStack.lastIndexOf(name);
  if (idx !== -1) {
    overlayStack.splice(idx, 1);
  }
}

function setPageScrollLock(locked) {
  const root = document.documentElement;
  if (locked) {
    if (!root.classList.contains("has-overlay-open")) {
      const scrollbarWidth = window.innerWidth - root.clientWidth;
      root.style.setProperty(
        "--scrollbar-comp",
        scrollbarWidth > 0 ? `${scrollbarWidth}px` : "0px",
      );
      root.classList.add("has-overlay-open");
    }
  } else {
    root.classList.remove("has-overlay-open");
    root.style.setProperty("--scrollbar-comp", "0px");
  }
}

function syncBodyScroll() {
  setPageScrollLock(overlayStack.length > 0);
}

window.setPageScrollLock = setPageScrollLock;

function setOverlayVisible(el, visible) {
  el.classList.toggle("is-open", visible);
  el.setAttribute("aria-hidden", String(!visible));
}

// Ajoute un calque à la pile + une entrée d'historique (bouton Retour mobile)
function pushOverlay(name) {
  removeFromStack(name);
  overlayStack.push(name);
  syncBodyScroll();
  window.history.pushState({ tadanoDepth: overlayStack.length }, "");
}

// Retire un calque de la pile et consomme son entrée d'historique si besoin
function popOverlay(name, fromPopState) {
  removeFromStack(name);
  syncBodyScroll();
  if (!fromPopState && window.history.state?.tadanoDepth > overlayStack.length) {
    ignoreNextPopState = true;
    window.history.back();
  }
}

function closeTopOverlay(fromPopState = false) {
  const topOverlay = overlayStack[overlayStack.length - 1];
  if (topOverlay === "lightbox") {
    closeLightbox(fromPopState);
  } else if (topOverlay) {
    closeModal(topOverlay, fromPopState);
  }
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal || modal.classList.contains("is-open")) return;
  setOverlayVisible(modal, true);
  pushOverlay(id);
}

function closeModal(id, fromPopState = false) {
  const modal = document.getElementById(id);
  if (!modal || !modal.classList.contains("is-open")) return;
  setOverlayVisible(modal, false);
  popOverlay(id, fromPopState);
}

function switchModal(fromId, toId) {
  const fromModal = document.getElementById(fromId);
  const toModal = document.getElementById(toId);
  if (!toModal) return;

  if (fromModal?.classList.contains("is-open")) {
    setOverlayVisible(fromModal, false);
    removeFromStack(fromId);
  }

  // Remplace l'entrée d'historique au lieu d'en ajouter une
  setTimeout(() => {
    setOverlayVisible(toModal, true);
    removeFromStack(toId);
    overlayStack.push(toId);
    syncBodyScroll();
    window.history.replaceState({ tadanoDepth: overlayStack.length }, "");
  }, 260);
}

// Remplace le calque du dessus par un autre, sur la même entrée d'historique
// (le bouton Retour ramène alors au calque d'en dessous)
function swapTopOverlay(toId) {
  const toEl = document.getElementById(toId);
  if (!toEl) return;

  const fromId = overlayStack[overlayStack.length - 1];
  const fromEl = fromId && document.getElementById(fromId);
  if (fromEl) setOverlayVisible(fromEl, false);
  if (fromId) removeFromStack(fromId);

  setOverlayVisible(toEl, true);
  removeFromStack(toId);
  overlayStack.push(toId);
  syncBodyScroll();
  window.history.replaceState({ tadanoDepth: overlayStack.length }, "");
}

function openLightbox(src, caption = "", similar = null) {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  if (!lightbox || !lightboxImg || !src) return;

  lightboxImg.src = src;
  lightboxImg.alt = caption || "Aperçu agrandi";
  if (lightboxCaption) {
    lightboxCaption.textContent = caption;
    lightboxCaption.hidden = !caption;
  }

  // Bouton « Demander un projet similaire » (photos du portfolio)
  const similarBtn = document.getElementById("lightboxSimilarBtn");
  if (similarBtn) {
    similarBtn.hidden = !similar;
    similarBtn.dataset.similarType = similar?.type || "";
    similarBtn.dataset.similarSubject = similar?.subject || "";
  }

  setOverlayVisible(lightbox, true);
  if (overlayStack[overlayStack.length - 1] !== "lightbox") {
    pushOverlay("lightbox");
  }
}

function closeLightbox(fromPopState = false) {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  if (!lightbox || !lightboxImg || !lightbox.classList.contains("is-open")) {
    return;
  }

  setOverlayVisible(lightbox, false);
  popOverlay("lightbox", fromPopState);

  // Vide l'image après l'animation de fermeture
  setTimeout(() => {
    if (lightbox.classList.contains("is-open")) return;
    lightboxImg.removeAttribute("src");
    if (lightboxCaption) {
      lightboxCaption.textContent = "";
      lightboxCaption.hidden = true;
    }
  }, 300);
}

window.openModal = openModal;
window.closeModal = closeModal;
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;

window.addEventListener("popstate", () => {
  if (ignoreNextPopState) {
    ignoreNextPopState = false;
    return;
  }
  closeTopOverlay(true);
});

/* ==========================================================================
   5. RENDU AUTOMATIQUE DU PORTFOLIO « MES RÉALISATIONS » + FILTRES
   ========================================================================== */
function resolvePortfolioSrc(file) {
  const clean = String(file || "").trim();
  if (
    clean.startsWith("http://") ||
    clean.startsWith("https://") ||
    clean.startsWith("media/") ||
    clean.startsWith("/")
  ) {
    return clean;
  }
  return `media/images/realisations/${clean}`;
}

function contactTypeFor(item) {
  return item.contact || (item.cat === "Design 2D" ? "design" : "impression3d");
}

// Attributs communs : zoom photo + « Demander un projet similaire »
function portfolioTileAttrs(item) {
  const src = escapeHtml(resolvePortfolioSrc(item.file));
  const title = escapeHtml(item.title || "Réalisation Tadano Craft");
  return `role="button" tabindex="0"
    data-lightbox-src="${src}"
    data-lightbox-caption="${title}"
    data-similar-type="${contactTypeFor(item)}"
    data-similar-subject="${title}"`;
}

function portfolioAlt(item) {
  return escapeHtml(
    item.alt ||
      `${item.title || "Création sur mesure"} — Réalisation ${item.cat || "Design & 3D"} par Tadano Craft à Charleroi`,
  );
}

function initWorkPreview() {
  const previewEl = document.getElementById("workPreview");
  if (!previewEl) return;

  const featured = REALISATIONS_PORTFOLIO.filter((item) => item.featured);
  const items = (featured.length ? featured : REALISATIONS_PORTFOLIO).slice(
    0,
    4,
  );

  previewEl.innerHTML = items
    .map(
      (item) => `
        <figure class="work-tile" ${portfolioTileAttrs(item)}>
          <img
            src="${escapeHtml(resolvePortfolioSrc(item.file))}"
            width="600"
            height="750"
            loading="lazy"
            alt="${portfolioAlt(item)}"
          />
          <figcaption class="work-tile__caption">
            <span class="work-tile__cat">${escapeHtml(item.cat || "")}</span>
            <span class="work-tile__title">${escapeHtml(item.title || "")}</span>
          </figcaption>
        </figure>
      `,
    )
    .join("");
}

function initPortfolioGallery() {
  const gridEl = document.getElementById("portfolioGrid");
  const filtersEl = document.getElementById("portfolioFilters");

  if (!gridEl || REALISATIONS_PORTFOLIO.length === 0) return;

  let activeCat = "Tous";
  const uniqueCats = [
    ...new Set(REALISATIONS_PORTFOLIO.map((item) => item.cat).filter(Boolean)),
  ];

  function renderItems() {
    const visibleItems =
      activeCat === "Tous"
        ? REALISATIONS_PORTFOLIO
        : REALISATIONS_PORTFOLIO.filter((item) => item.cat === activeCat);

    gridEl.innerHTML = visibleItems
      .map((item) => {
        const src = escapeHtml(resolvePortfolioSrc(item.file));
        const title = escapeHtml(item.title || "Réalisation Tadano Craft");

        return `
          <figure class="masonry-item" ${portfolioTileAttrs(item)}>
            <img
              src="${src}"
              width="800"
              height="800"
              loading="lazy"
              alt="${portfolioAlt(item)}"
            />
            <figcaption class="masonry-item__caption">
              ${title}
            </figcaption>
          </figure>
        `;
      })
      .join("");
  }

  if (filtersEl) {
    if (uniqueCats.length > 1) {
      const allCats = ["Tous", ...uniqueCats];
      filtersEl.innerHTML = allCats
        .map(
          (cat) => `
            <button
              type="button"
              role="tab"
              aria-selected="${cat === activeCat}"
              class="shop-filter-pill ${cat === activeCat ? "is-active" : ""}"
              data-portfolio-cat="${escapeHtml(cat)}"
            >
              ${escapeHtml(cat)}
            </button>
          `,
        )
        .join("");

      filtersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-portfolio-cat]");
        if (!btn) return;

        activeCat = btn.dataset.portfolioCat;
        filtersEl.querySelectorAll("[data-portfolio-cat]").forEach((pill) => {
          const isSelected = pill.dataset.portfolioCat === activeCat;
          pill.classList.toggle("is-active", isSelected);
          pill.setAttribute("aria-selected", String(isSelected));
        });
        renderItems();
      });
    } else {
      filtersEl.hidden = true;
    }
  }

  renderItems();
}

/* ==========================================================================
   6. CARROUSEL 3D & BOUCLIER ANTI-BLOCAGE DU SCROLL SUR MOBILE
   ========================================================================== */
function initStudio3DCarousel() {
  const viewerCard = document.getElementById("viewerCard");
  const viewer = document.getElementById("studioModelViewer");
  const scrollGuard = document.getElementById("viewerScrollGuard");
  const hintBtn = document.getElementById("viewerHintBtn");
  const hintText = document.getElementById("viewerHintText");
  const titleEl = document.getElementById("viewerModelTitle");
  const counterEl = document.getElementById("viewerCounter");
  const prevBtn = document.getElementById("viewerPrevBtn");
  const nextBtn = document.getElementById("viewerNextBtn");
  const dotsContainer = document.getElementById("viewerDots");

  if (!viewer || MODELS_3D.length === 0) return;

  let currentIndex = 0;

  const touchMedia = window.matchMedia("(hover: none), (pointer: coarse)");

  function set3DInteractive(active) {
    if (!viewerCard) return;
    const isTouch = touchMedia.matches;

    if (!isTouch) {
      viewerCard.classList.remove("is-3d-active");
      if (hintText) hintText.textContent = "Tournez à 360°";
      if (hintBtn) hintBtn.setAttribute("aria-pressed", "false");
      return;
    }

    viewerCard.classList.toggle("is-3d-active", active);
    if (hintBtn) hintBtn.setAttribute("aria-pressed", String(active));
    if (hintText) {
      hintText.textContent = active
        ? "Réactiver le défilement"
        : "Touchez pour tourner à 360°";
    }
  }

  set3DInteractive(false);
  if (touchMedia.addEventListener) {
    touchMedia.addEventListener("change", () => set3DInteractive(false));
  }

  scrollGuard?.addEventListener("click", () => {
    set3DInteractive(true);
  });

  hintBtn?.addEventListener("click", (e) => {
    if (!touchMedia.matches) return;
    e.stopPropagation();
    const currentlyActive = viewerCard?.classList.contains("is-3d-active");
    set3DInteractive(!currentlyActive);
  });

  document.addEventListener(
    "touchstart",
    (e) => {
      if (
        viewerCard &&
        viewerCard.classList.contains("is-3d-active") &&
        !viewerCard.contains(e.target)
      ) {
        set3DInteractive(false);
      }
    },
    { passive: true },
  );

  if (dotsContainer) {
    dotsContainer.innerHTML = MODELS_3D.map(
      (model, idx) =>
        `<button type="button" class="viewer-dot" data-index="${idx}" aria-label="Afficher ${escapeHtml(model.title)}"></button>`,
    ).join("");
  }

  const dots = dotsContainer?.querySelectorAll(".viewer-dot") || [];

  function showModel(index, animate = true) {
    currentIndex = (index + MODELS_3D.length) % MODELS_3D.length;
    const item = MODELS_3D[currentIndex];

    if (titleEl) titleEl.textContent = item.title;
    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${MODELS_3D.length}`;
    }
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentIndex);
    });

    const loadModel = () => {
      viewer.setAttribute("src", item.src);
      viewer.setAttribute("alt", item.alt);
    };

    if (!animate) {
      loadModel();
      return;
    }

    viewer.classList.add("is-switching");
    setTimeout(() => {
      loadModel();
      setTimeout(() => viewer.classList.remove("is-switching"), 600);
    }, 150);
  }

  showModel(0, false);

  viewer.addEventListener("load", () => {
    viewer.classList.remove("is-switching");
  });

  document.getElementById("viewerSimilarBtn")?.addEventListener("click", () => {
    const item = MODELS_3D[currentIndex];
    requestSimilarProject(item.contact || "impression3d", item.title);
  });

  prevBtn?.addEventListener("click", () => showModel(currentIndex - 1));
  nextBtn?.addEventListener("click", () => showModel(currentIndex + 1));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      showModel(Number(dot.dataset.index));
    });
  });
}

/* ==========================================================================
   6B. FORMULAIRE DE CONTACT EN 4 ÉTAPES
   ========================================================================== */
// Choix proposés à l'étape 2, selon le type de projet choisi à l'étape 1
const CONTACT_PRECISIONS = {
  design: [
    "Logo",
    "Identité visuelle complète",
    "Flyers, cartes, affiches",
    "Lettrage véhicule / vitrine",
  ],
  impression3d: [
    "Pièce de remplacement",
    "Objet personnalisé",
    "Prototype / petite série",
    "Je ne sais pas encore",
  ],
  plv: [
    "Chevalet NFC / QR avis Google",
    "Présentoir comptoir",
    "Porte-cartes de visite",
    "Autre support",
  ],
  autre: ["Stickers", "Goodies / tours de cou", "Vectorisation", "Autre"],
};

function initContactStepper() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const steps = [...form.querySelectorAll(".form-step")];
  const segments = document.querySelectorAll(".form-progress__segment");
  const stepCurrentEl = document.getElementById("stepCurrent");
  const formNav = form.querySelector(".form-nav");
  const backBtn = document.getElementById("stepBackBtn");
  const nextBtn = document.getElementById("stepNextBtn");
  const submitBtn = document.getElementById("submitBtn");
  const successMsg = document.getElementById("successMsg");
  const precisionChips = document.getElementById("precisionChips");
  const recapEl = document.getElementById("formRecap");
  const inputProjet = document.getElementById("inputProjet");
  const inputEmail = document.getElementById("inputEmail");
  const inputPhone = document.getElementById("inputPhone");
  const lastStep = steps.length;
  let current = 1;
  let lastPointerDown = 0;

  const checkedInput = (name) =>
    form.querySelector(`input[name="${name}"]:checked`);
  const checkedValue = (name) => checkedInput(name)?.value || "";

  function goToStep(n, focus = true) {
    current = Math.min(Math.max(n, 1), lastStep);

    steps.forEach((step, idx) => {
      step.hidden = idx + 1 !== current;
    });
    segments.forEach((seg, idx) => {
      seg.classList.toggle("is-done", idx + 1 < current);
      seg.classList.toggle("is-current", idx + 1 === current);
    });
    if (stepCurrentEl) stepCurrentEl.textContent = String(current);

    // Étape 1 : on avance en touchant une carte (« Continuer » si déjà choisie)
    backBtn.hidden = current === 1;
    nextBtn.hidden =
      current === lastStep || (current === 1 && !checkedValue("etape_type"));
    submitBtn.hidden = current !== lastStep;

    if (current === lastStep) updateRecap();
    form.closest(".modal-dialog")?.scrollTo({ top: 0 });
    if (focus) {
      steps[current - 1]
        .querySelector(".form-step__question")
        ?.focus({ preventScroll: true });
    }
  }

  function renderPrecisions() {
    const key = checkedInput("etape_type")?.dataset.precisions;
    precisionChips.innerHTML = (CONTACT_PRECISIONS[key] || [])
      .map(
        (opt) => `
          <label class="chip">
            <input type="radio" name="etape_precision" value="${escapeHtml(opt)}" class="sr-only" />
            <span>${escapeHtml(opt)}</span>
          </label>`,
      )
      .join("");
  }

  function updateRecap() {
    const typeTitle = checkedInput("etape_type")
      ?.closest(".choice-card")
      ?.querySelector(".choice-card__title")?.textContent;
    const parts = [
      typeTitle,
      checkedValue("etape_precision"),
      checkedValue("etape_delai"),
    ].filter(Boolean);
    recapEl.textContent = parts.length
      ? `Votre demande : ${parts.join(" · ")}`
      : "";
  }

  function validateStep(n) {
    if (n === 1) return Boolean(checkedValue("etape_type"));
    if (n === 3) return TadanoValidator.validateText(inputProjet, 5);
    return true;
  }

  function nextStep() {
    if (validateStep(current)) goToStep(current + 1);
  }

  function resetStepper() {
    form.reset();
    renderPrecisions();
    [inputProjet, inputEmail, inputPhone].forEach((el) =>
      setFieldError(el, ""),
    );
    successMsg.hidden = true;
    formNav.hidden = false;
    goToStep(1, false);
  }

  // Étape 1 : un toucher/clic sur une carte passe directement à l'étape 2.
  // Au clavier (flèches), on choisit puis on valide avec « Continuer ».
  form.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".choice-card")) lastPointerDown = Date.now();
  });

  form.addEventListener("change", (e) => {
    if (e.target.name !== "etape_type") return;
    renderPrecisions();
    if (current === 1) nextBtn.hidden = false;
  });

  form.addEventListener("click", (e) => {
    if (
      e.target.name === "etape_type" &&
      current === 1 &&
      Date.now() - lastPointerDown < 1000
    ) {
      setTimeout(() => goToStep(2), 200);
    }
  });

  backBtn.addEventListener("click", () => goToStep(current - 1));
  nextBtn.addEventListener("click", nextStep);

  inputProjet?.addEventListener("blur", () => {
    if (inputProjet.value.trim()) TadanoValidator.validateText(inputProjet, 5);
  });
  inputEmail?.addEventListener("blur", () =>
    TadanoValidator.validateEmail(inputEmail),
  );
  inputPhone?.addEventListener("blur", () =>
    TadanoValidator.validatePhone(inputPhone, false),
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Touche Entrée avant la dernière étape = « Continuer »
    if (current !== lastStep) {
      nextStep();
      return;
    }

    if (!TadanoValidator.validateText(inputProjet, 5)) {
      goToStep(3);
      return;
    }
    const validEmail = TadanoValidator.validateEmail(inputEmail);
    const validPhone = TadanoValidator.validatePhone(inputPhone, false);
    if (!validEmail || !validPhone) return;

    // Mêmes champs qu'avant pour le script Apps Script :
    // type_projet, projet, nom, email, phone, societe, tva
    const data = TadanoSpamGuard.clean(new FormData(form));
    const isBot = TadanoSpamGuard.isBot(form);
    const precision = checkedValue("etape_precision");
    const delai = checkedValue("etape_delai");
    data.set(
      "type_projet",
      [checkedValue("etape_type"), precision].filter(Boolean).join(" — "),
    );
    if (delai) {
      data.set("projet", `${data.get("projet")}\n\nDélai souhaité : ${delai}`);
    }
    ["etape_type", "etape_precision", "etape_delai"].forEach((key) =>
      data.delete(key),
    );

    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Envoi en cours...";
    submitBtn.disabled = true;

    // Robot détecté : on simule le succès sans rien envoyer au script
    const request = isBot
      ? Promise.resolve()
      : fetch(STUDIO_CONFIG.urlGoogleScript, {
          method: "POST",
          body: new URLSearchParams(data),
          mode: "no-cors",
        });

    request
      .then(() => {
        steps.forEach((step) => {
          step.hidden = true;
        });
        formNav.hidden = true;
        successMsg.hidden = false;
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;

        setTimeout(() => {
          closeModal("modalContact");
          setTimeout(resetStepper, 400);
        }, 3000);
      })
      .catch((error) => {
        console.error("Erreur d'envoi :", error);
        submitBtn.textContent = "Erreur. Réessayez.";
        submitBtn.disabled = false;
        setTimeout(() => {
          submitBtn.textContent = originalText;
        }, 3000);
      });
  });

  goToStep(1, false);

  return {
    // Pré-sélectionne le type, propose les précisions (étape 2)
    // et commence la description avec le projet de référence
    prefill(type, subject) {
      resetStepper();
      const radio = form.querySelector(
        `input[name="etape_type"][data-precisions="${type}"]`,
      );
      if (radio) {
        radio.checked = true;
        renderPrecisions();
      }
      if (subject) {
        inputProjet.value = `Bonjour, je souhaiterais un projet similaire à « ${subject} ».\n`;
      }
      goToStep(radio ? 2 : 1, false);
    },
  };
}

let contactStepper = null;

// « Demander un projet similaire » : formulaire pré-rempli, ouvert par-dessus
// le calque actuel (lightbox remplacée, modale Réalisations conservée)
function requestSimilarProject(type, subject) {
  contactStepper?.prefill(type, subject);
  if (overlayStack[overlayStack.length - 1] === "lightbox") {
    swapTopOverlay("modalContact");
  } else {
    openModal("modalContact");
  }
}

/* ==========================================================================
   6C. FOND ANIMÉ : GRILLE DE POINTS EN VAGUE (CANVAS, BOUCLE INFINIE)
   ========================================================================== */
const DOT_WAVE = {
  gap: 22, // espacement des points (px)
  size: 1.6, // taille d'un point (px)
  fps: 30, // images par seconde (léger pour la batterie)
  baseAlpha: 0.07, // opacité des points au repos
  crestAlpha: 0.38, // opacité supplémentaire sur la crête de la vague
  lift: 1.6, // ondulation verticale des points (px)
  colorCool: "150, 162, 210", // bleu acier
  colorWarm: "176, 140, 220", // violet (crête de la vague)
};

function initDotWaveBackground() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reduceMotion || !document.body.classList.contains("page-wrapper")) return;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.className = "bg-dots";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  document.documentElement.classList.add("has-live-bg");

  const { gap, size, baseAlpha, crestAlpha, lift } = DOT_WAVE;
  const frameDelay = 1000 / DOT_WAVE.fps;
  const cool = `rgb(${DOT_WAVE.colorCool})`;
  const warm = `rgb(${DOT_WAVE.colorWarm})`;
  let width = 0;
  let height = 0;
  let rafId = null;
  let lastFrame = 0;
  let resizeTimer = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(time) {
    const t = time / 1000;
    ctx.clearRect(0, 0, width, height);

    for (let y = gap / 2; y < height + gap; y += gap) {
      for (let x = gap / 2; x < width + gap; x += gap) {
        // Deux vagues croisées = mouvement organique, sans début ni fin
        const main = Math.sin(x * 0.009 + y * 0.006 - t * 0.85);
        const cross = Math.sin(x * 0.004 - y * 0.008 + t * 0.55);
        const level = (main + cross * 0.6 + 1.6) / 3.2; // 0 → 1
        const crest = level * level * level;

        ctx.globalAlpha = baseAlpha + crest * crestAlpha;
        ctx.fillStyle = crest > 0.45 ? warm : cool;
        ctx.fillRect(x, y + main * lift, size, size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop(time) {
    rafId = requestAnimationFrame(loop);
    if (time - lastFrame < frameDelay) return;
    lastFrame = time;
    draw(time);
  }

  function start() {
    if (rafId === null) rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  resize();
  draw(performance.now());
  start();

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      draw(performance.now());
    }, 150);
  });

  // Pause quand l'onglet n'est pas visible (économie de batterie)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
}

/* ==========================================================================
   7. INITIALISATION GLOBALE AU CHARGEMENT DE LA PAGE
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initDotWaveBackground();
  initPortfolioGallery();
  initWorkPreview();
  initStudio3DCarousel();
  contactStepper = initContactStepper();

  // Ancres directes : tadanocraft.com/#sur-mesure, /#services, /#realisations,
  // /#devis-design, /#devis-impression3d, /#devis-plv (formulaire pré-rempli)
  const hash = window.location.hash;
  const devisMatch = hash.match(/^#devis-(design|impression3d|plv|autre)$/);
  if (devisMatch && contactStepper) {
    contactStepper.prefill(devisMatch[1]);
    openModal("modalContact");
  } else if (hash === "#sur-mesure") {
    openModal("modalContact");
  } else if (hash === "#services") {
    openModal("modalServices");
  }

  // A. Flux Instagram Behold.so
  const instaCard = document.getElementById("instaCard");
  const instaPostImg = document.getElementById("instaPostImg");

  if (instaCard && instaPostImg && STUDIO_CONFIG.urlBeholdFeed) {
    fetch(STUDIO_CONFIG.urlBeholdFeed)
      .then((response) => {
        if (!response.ok) throw new Error("Erreur HTTP " + response.status);
        return response.json();
      })
      .then((data) => {
        const posts = Array.isArray(data) ? data : data.posts;
        if (!posts || posts.length === 0) return;

        const latestPost = posts[0];
        const imageUrl =
          latestPost.mediaType === "VIDEO"
            ? latestPost.thumbnailUrl || latestPost.sizes?.medium?.mediaUrl
            : latestPost.sizes?.medium?.mediaUrl ||
              latestPost.mediaUrl ||
              latestPost.thumbnailUrl;

        if (imageUrl) instaPostImg.src = imageUrl;
        if (latestPost.permalink) instaCard.href = latestPost.permalink;
        if (latestPost.caption)
          instaPostImg.alt = latestPost.caption.slice(0, 120);
      })
      .catch((err) => console.warn("Flux Instagram en mode secours :", err));
  }

  // B. Délégation des clics (Modales & Zoom Photo)
  document.addEventListener("click", (e) => {
    const openTrigger = e.target.closest("[data-modal-open]");
    if (openTrigger) {
      openModal(openTrigger.dataset.modalOpen);
      return;
    }

    const closeTrigger = e.target.closest("[data-modal-close]");
    if (closeTrigger) {
      closeModal(closeTrigger.dataset.modalClose);
      return;
    }

    const switchTrigger = e.target.closest("[data-switch-modal]");
    if (switchTrigger) {
      const [fromId, toId] = switchTrigger.dataset.switchModal.split(":");
      switchModal(fromId, toId);
      return;
    }

    const similarTrigger = e.target.closest("[data-similar-open]");
    if (similarTrigger) {
      requestSimilarProject(
        similarTrigger.dataset.similarType,
        similarTrigger.dataset.similarSubject,
      );
      return;
    }

    const lightboxTrigger = e.target.closest("[data-lightbox-src]");
    if (lightboxTrigger) {
      const { lightboxSrc, lightboxCaption, similarType, similarSubject } =
        lightboxTrigger.dataset;
      openLightbox(
        lightboxSrc,
        lightboxCaption || "",
        similarType ? { type: similarType, subject: similarSubject } : null,
      );
      return;
    }

    if (
      e.target.closest("[data-lightbox-close]") ||
      e.target.id === "lightbox" ||
      e.target.classList.contains("lightbox__content")
    ) {
      closeLightbox();
      return;
    }

    if (e.target.classList.contains("modal-backdrop")) {
      closeModal(e.target.id);
    }
  });

  // C. Accessibilité clavier (Entrée, Espace & Échap)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const active = document.activeElement;
      if (
        active &&
        active.getAttribute("role") === "button" &&
        active.tagName !== "BUTTON"
      ) {
        e.preventDefault();
        active.click();
      }
    }

    if (e.key === "Escape") closeTopOverlay();
  });

  // E. Bouton magnétique à la demande (PC uniquement)
  const magneticBtn = document.getElementById("magneticBtn");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (magneticBtn && !prefersReducedMotion) {
    const magneticText = magneticBtn.querySelector(".btn-fab__text");
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let rafId = null;

    function applyMagnet(x, y) {
      magneticBtn.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (magneticText) {
        magneticText.style.transform = `translate3d(${(x * 0.25).toFixed(2)}px, ${(y * 0.25).toFixed(2)}px, 0)`;
      }
    }

    function animateMagneticBtn() {
      const ease = targetX === 0 && targetY === 0 ? 0.08 : 0.12;
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;

      const settled =
        Math.abs(targetX - currentX) <= 0.05 &&
        Math.abs(targetY - currentY) <= 0.05;
      if (settled) {
        currentX = targetX;
        currentY = targetY;
      }

      applyMagnet(currentX, currentY);
      rafId = settled ? null : requestAnimationFrame(animateMagneticBtn);
    }

    function setMagnetTarget(x, y) {
      if (x === targetX && y === targetY) return;
      targetX = x;
      targetY = y;
      if (rafId === null) rafId = requestAnimationFrame(animateMagneticBtn);
    }

    window.addEventListener(
      "mousemove",
      (e) => {
        if (window.innerWidth < 1024) {
          setMagnetTarget(0, 0);
          return;
        }

        const rect = magneticBtn.getBoundingClientRect();
        const margin = 32;
        const isNear =
          e.clientX >= rect.left - margin &&
          e.clientX <= rect.right + margin &&
          e.clientY >= rect.top - margin &&
          e.clientY <= rect.bottom + margin;

        if (!isNear) {
          setMagnetTarget(0, 0);
          return;
        }

        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        setMagnetTarget(
          Math.max(-8, Math.min(8, dx)),
          Math.max(-5, Math.min(5, dy)),
        );
      },
      { passive: true },
    );

    document.addEventListener("mouseleave", () => setMagnetTarget(0, 0));
  }

  // E2. Bouton flottant visible seulement quand il est utile
  const fabWrapper = document.querySelector(".fab-wrapper");
  const fabHideZones = [
    document.querySelector(".header-actions"),
    document.querySelector(".contact-section"),
    document.querySelector(".site-footer"),
  ].filter(Boolean);

  if (fabWrapper && "IntersectionObserver" in window) {
    const visibleZones = new Set();
    const fabObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleZones.add(entry.target);
        else visibleZones.delete(entry.target);
      });
      fabWrapper.classList.toggle("is-hidden", visibleZones.size > 0);
    });
    fabHideZones.forEach((zone) => fabObserver.observe(zone));
  } else {
    fabWrapper?.classList.remove("is-hidden");
  }

  // F. Rotation aléatoire de la vidéo d'en-tête
  const heroGif = document.getElementById("heroGif");
  if (heroGif) {
    const gifs = [
      "media/videos/igor-freitas-mesa.webm",
      "media/videos/eb50875a68b04b0480fa929af2c7547c.webm",
      "media/videos/0add5a26394fa458118f96c0bb49e840.webm",
    ];
    heroGif.src = gifs[Math.floor(Math.random() * gifs.length)];
  }
});
