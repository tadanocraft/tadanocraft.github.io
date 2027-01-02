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

// Modèles personnalisables du bloc 3D de l'accueil (ordinateur et tablette).
// Un bloc { … } par modèle : flèches, points et compteur apparaissent dès le deuxième.
// prix : le même que prixDepart dans js/sur-mesure.js
// etiquette : en haut du bloc (« À personnaliser » par défaut)
// texte : phrase affichée sur la carte du téléphone
// lien : l'ancre est l'id du modèle dans js/sur-mesure.js
// affiche : image d'attente pendant le chargement (facultative)
// retourner : animations du GLB pour le bouton « Retourner la plaque » (facultatif)
const MODELS_3D = [
  {
    src: "media/3d/chevalet-multifonction.glb",
    affiche: "media/images/modeles/chevalet-multifonction.webp",
    title: "Chevalet multifonction",
    alt: "Chevalet multifonction personnalisable — Modèle 3D interactif",
    prix: "À partir de 35 €",
    lien: "pages/sur-mesure.html#chevalet-multifonction",
    texte: "Choisissez vos couleurs, je crée votre design.",
    retourner: { versArriere: "Retourner", versAvant: "Remettre" },
  },
  {
    src: "media/3d/chevalet-cafe-lofino.glb",
    title: "Café Lofino",
    etiquette: "Exemple de design",
    alt: "Chevalet de table Café Lofino, carte à scanner et table réservée — Modèle 3D interactif",
    prix: "À partir de 35 €",
    lien: "pages/sur-mesure.html#chevalet-multifonction",
    texte: "Exemple de design, version café.",
    retourner: { versArriere: "Retourner", versAvant: "Remettre" },
  },
];

// Liste express « Mes réalisations » : 1 ligne = 1 photo dans la galerie !
// Dossier par défaut : media/images/realisations/
// date : "AAAA-MM-JJ" (date de la réalisation) → les plus récentes passent en premier
//        partout : aperçu de la carte « Mes réalisations », galerie, accueil.
//        Pour une nouvelle photo : ajouter une ligne avec la date du jour, c'est tout.
// featured: true → affichée aussi dans « Réalisations récentes » sur l'accueil (4 max)
// apercu: false  → jamais tirée au sort pour l'aperçu de la carte (ex. visuel de Noël)
// vignette: true → version légère (720 px) dans realisations/vignettes/, même nom.
//        Facultatif : sans cette ligne, la photo d'origine est affichée partout.
// modele3d: "media/3d/….glb" → facultatif : étiquette « 3D » et bouton « Voir en 3D »
// video: "media/videos/….webm" → facultatif : étiquette « Vidéo », lue en boucle et
//        sans son quand on agrandit la photo (file = image affichée avant la vidéo)
// contact : type pré-sélectionné par « Demander un projet similaire »
//           (par défaut : design pour « Design 2D », impression3d sinon)
const REALISATIONS_PORTFOLIO = [
  {
    file: "Tadano-Craft_Borne-tablette.webp",
    date: "2026-12-31",
    title: "Borne pour tablette, imprimée en 3D — Tadano Craft",
    cat: "Impression 3D",
    alt: "Borne de bureau noire imprimée en 3D pour une tablette, avec horloge, suivi du PC et musique à l'écran — Tadano Craft",
    video: "media/videos/borne-tablette.webm",
  },
  {
    file: "Tadano-Craft_Borne-tablette-3D.webp",
    date: "2026-12-31",
    title: "Borne pour tablette (rendu 3D) — Tadano Craft",
    cat: "Impression 3D",
    alt: "Rendu 3D de la borne de bureau pour tablette, vue sous tous les angles — Tadano Craft",
    video: "media/videos/borne-tablette-3d.webm",
  },
  {
    file: "JHC_Comptoir.webp",
    vignette: true,
    date: "2026-12-30",
    title: "Porte-cartes et chevalet QR — Jacob Haute Coiffure",
    cat: "Impression 3D",
    alt: "Porte-cartes de visite à quatre cases et chevalet QR imprimés en 3D, sur le comptoir de Jacob Haute Coiffure — Tadano Craft",
    contact: "plv",
  },
  {
    file: "Tadano-Craft_Cartes-visite.webp",
    vignette: true,
    date: "2026-12-30",
    title: "Porte-cartes 3 rangées (rendu 3D) — Tadano Craft",
    cat: "Impression 3D",
    alt: "Rendu 3D d'un porte-cartes de visite à trois rangées, effet bois avec plaquette Tadano Craft — Tadano Craft",
    contact: "plv",
  },
  {
    file: "cafe-lofino-mockup.webp",
    vignette: true,
    date: "2026-12-28",
    title: "Chevalets de table — Café Lofino",
    cat: "Impression 3D",
    alt: "Mise en situation de deux chevalets de table Café Lofino, carte à scanner et table réservée — Tadano Craft",
    contact: "plv",
    modele3d: "media/3d/chevalet-cafe-lofino.glb",
  },
  {
    file: "Pierret_Camionette.webp",
    date: "2026-11-24",
    title: "Lettrage utilitaire — Pierret",
    cat: "Design 2D",
    alt: "Design graphique et lettrage publicitaire sur camionnette Pierret — Tadano Craft",
    featured: true,
  },
  {
    file: "JHC_Chevalet.webp",
    vignette: true,
    date: "2026-12-10",
    title: "Chevalet QR de prise de RDV — Jacob Haute Coiffure",
    cat: "Impression 3D",
    alt: "Présentoir comptoir imprimé en 3D avec QR code prise de RDV — Tadano Craft Charleroi",
    featured: true,
    contact: "plv",
    modele3d: "media/3d/Jacob Haute Coiffure_Présentoir-02.glb",
  },
  {
    file: "boite-refermable.webp",
    vignette: true,
    date: "2026-11-24",
    title: "Boîte de rangement texturée",
    cat: "Impression 3D",
    alt: "Conception et impression 3D d'une boîte refermable sur mesure — Tadano Craft",
    featured: true,
  },
  {
    file: "Print-my-car.webp",
    vignette: true,
    date: "2026-11-24",
    title: "Plaque déco en relief — Print My Car",
    cat: "Impression 3D",
    alt: "Modélisation et impression 3D automobile Print My Car — Tadano Craft",
    featured: true,
  },
  {
    file: "pot-de-pates-orange.webp",
    vignette: true,
    date: "2026-11-28",
    title: "Pot de rangement sur mesure (orange)",
    cat: "Impression 3D",
    alt: "Pot de rangement alimentaire orange conçu et imprimé en 3D — Tadano Craft Charleroi",
  },
  {
    file: "pot-de-pates-vert.webp",
    vignette: true,
    date: "2026-11-28",
    title: "Pot de rangement sur mesure (vert)",
    cat: "Impression 3D",
    alt: "Pot de rangement alimentaire vert conçu et imprimé en 3D — Tadano Craft Charleroi",
  },
  {
    file: "Tadano-Craft_Porte-cle.webp",
    vignette: true,
    date: "2026-11-24",
    title: "Porte-clés bicolore Tadano Craft",
    cat: "Impression 3D",
    alt: "Porte-clés personnalisé imprimé en 3D aux couleurs Tadano Craft",
    modele3d: "media/3d/plaquette tadano v2.glb",
  },
  {
    file: "ventilation.webp",
    vignette: true,
    date: "2026-11-24",
    title: "Grille de ventilation technique",
    cat: "Impression 3D",
    alt: "Pièce de ventilation technique conçue et imprimée en 3D sur mesure — Tadano Craft",
  },
  {
    file: "Grand-Visuel-Noel.webp",
    vignette: true,
    date: "2026-11-24",
    title: "Habillage de vitrine grand format — Noël",
    cat: "Design 2D",
    alt: "Création graphique grand format édition Noël — Tadano Craft",
  },
];

// Aperçu de la carte « Mes réalisations » sur l'accueil :
//   "jour"     → 2 réalisations au hasard, qui changent chaque jour (conseillé)
//   "heure"    → change toutes les heures
//   "visite"   → change à chaque chargement de page
//   "recentes" → toujours les 2 plus récentes (selon la date)
const APERCU_REALISATIONS = "jour";

// Réalisations triées de la plus récente à la plus ancienne (sans date : à la fin)
function realisationsParDate(liste = REALISATIONS_PORTFOLIO) {
  return [...liste].sort((a, b) =>
    String(b.date || "").localeCompare(String(a.date || "")),
  );
}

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
      errEl.id = `${input.id}-erreur`;
      group.appendChild(errEl);
    }
    errEl.textContent = message;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", errEl.id);
  } else {
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    if (errEl) errEl.remove();
  }
}

// L'erreur disparaît dès qu'on corrige : sinon elle s'efface au moment du clic
// sur « Envoyer », le bouton remonte et le clic se perd
document.addEventListener("input", (e) => {
  if (e.target.matches?.(".form-control.is-invalid")) setFieldError(e.target, "");
});

// Amène le visiteur au premier champ à corriger
function montrerPremiereErreur(form) {
  const champ = form.querySelector(".form-control.is-invalid, .is-invalid input");
  champ?.focus({ preventScroll: true });
  champ?.closest(".form-group")?.scrollIntoView({ block: "center" });
}

// Envoi impossible (réseau) : message au-dessus du bouton, avec l'adresse e-mail
function afficherErreurEnvoi(form, visible) {
  form.querySelector(".form-error--envoi")?.remove();
  if (!visible) return;
  const message = document.createElement("p");
  message.className = "form-error form-error--envoi";
  message.setAttribute("role", "alert");
  message.textContent =
    "L'envoi n'a pas fonctionné. Vérifiez votre connexion et réessayez, ou écrivez-moi à contact@tadanocraft.com.";
  const bouton = form.querySelector('[type="submit"]');
  (bouton.closest(".form-nav") || bouton).before(message);
  message.scrollIntoView({ block: "nearest" });
}

window.montrerPremiereErreur = montrerPremiereErreur;
window.afficherErreurEnvoi = afficherErreurEnvoi;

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
// Menu du bas (téléphone / tablette) : false pour retirer la boutique
// (et enlever aussi le lien dans 404.html)
const BOUTIQUE_DANS_MENU_BAS = true;

function tabBarHtml({ base, pagesBase, isHome, isSurMesure, isBoutique }) {
  // Galerie et formulaire : fenêtres de l'accueil, ou ancres depuis les autres pages
  const onglets = [
    {
      nom: "Accueil",
      href: `${base}index.html`,
      actif: isHome,
      icone: "M3 11l9-8 9 8M5 9.5V20h5v-6h4v6h5V9.5",
    },
    {
      nom: "Modèles",
      href: `${pagesBase}sur-mesure.html`,
      actif: isSurMesure,
      icone: "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9",
    },
    {
      nom: "Réalisations",
      href: `${base}index.html#galerie`,
      fenetre: "modalRealisations",
      icone: "M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5 5 5M15.5 9h.01",
    },
    BOUTIQUE_DANS_MENU_BAS && {
      nom: "Boutique",
      href: `${pagesBase}boutique.html`,
      actif: isBoutique,
      icone: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
    },
    {
      nom: "Contact",
      href: `${base}index.html#devis`,
      fenetre: "modalContact",
      classe: "tab-bar__item--cta",
      icone: "M4 5h16v11H9l-5 4V5z",
    },
  ].filter(Boolean);

  const items = onglets.map(({ nom, href, actif, fenetre, classe, icone }) => {
    const classes = ["tab-bar__item", classe, actif && "is-active"]
      .filter(Boolean)
      .join(" ");
    const contenu = `
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${icone}" />
      </svg>
      <span>${nom}</span>`;
    return isHome && fenetre
      ? `<button type="button" class="${classes}" data-modal-open="${fenetre}">${contenu}</button>`
      : `<a href="${href}" class="${classes}"${actif ? ' aria-current="page"' : ""}>${contenu}</a>`;
  });

  return `
    <nav class="tab-bar${isSurMesure ? " tab-bar--compact" : ""}" aria-label="Navigation principale">
      ${items.join("")}
    </nav>`;
}

class TadanoHeader extends HTMLElement {
  connectedCallback() {
    const inPages = window.location.pathname.includes("/pages/");
    const base = inPages ? "../" : "";
    const pagesBase = inPages ? "" : "pages/";

    const isBoutique = window.location.pathname.includes("boutique.html");
    const isSurMesure = window.location.pathname.includes("sur-mesure.html");
    // Le formulaire de contact n'existe que sur l'accueil
    const isHome = !inPages;

    const ctaHtml = isHome
      ? `<button type="button" class="site-navbar__cta" data-modal-open="modalContact">Contact<svg class="icon-sm site-navbar__cta-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M5 12h14M13 6l6 6-6 6" /></svg></button>`
      : `<a href="${base}index.html#devis" class="site-navbar__cta">Contact<svg class="icon-sm site-navbar__cta-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M5 12h14M13 6l6 6-6 6" /></svg></a>`;

    // Cible du lien d'évitement : le contenu principal de la page
    const main = document.querySelector("main");
    if (main && !main.id) main.id = "contenu";
    if (main && !main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");

    this.innerHTML = `
      <a href="#${main?.id || "contenu"}" class="skip-link">Aller au contenu</a>
      <nav class="site-navbar" aria-label="Menu du haut">
        <div class="site-navbar__inner">
          <a href="${base}index.html" class="site-navbar__brand" aria-label="Accueil Tadano Craft">
            <img
              src="${base}media/images/identite/logo-tadano-craft.webp"
              alt="Tadano Craft"
              width="74"
              height="48"
              class="site-navbar__logo"
            />
          </a>
          <div class="site-navbar__links">
            <span class="site-navbar__indicator" aria-hidden="true"></span>
            <a href="${base}index.html" class="site-navbar__link site-navbar__link--home ${isHome ? "is-active" : ""}">Studio</a>
            <a href="${pagesBase}sur-mesure.html" class="site-navbar__link ${isSurMesure ? "is-active" : ""}">Modèles</a>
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
      ${tabBarHtml({ base, pagesBase, isHome, isSurMesure, isBoutique })}
    `;

    // « Accueil » quand on y est déjà : remonte en haut, sans recharger
    this.querySelector('.tab-bar [aria-current="page"]')?.addEventListener(
      "click",
      (e) => {
        e.preventDefault();
        const doux = !window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches;
        window.scrollTo({ top: 0, behavior: doux ? "smooth" : "auto" });
      },
    );

    initNavIndicator(this.querySelector(".site-navbar__links"));

    // Barre resserrée dès qu'on fait défiler la page
    const nav = this.querySelector(".site-navbar");
    const majDefilement = () =>
      nav.classList.toggle("is-scrolled", window.scrollY > 24);
    majDefilement();
    window.addEventListener("scroll", majDefilement, { passive: true });
  }
}

// Encadré qui glisse derrière la page active (et vers le lien survolé).
// En changeant de page, il part de la position de l'ancienne page.
function initNavIndicator(links) {
  const indicator = links?.querySelector(".site-navbar__indicator");
  const active = links?.querySelector(".site-navbar__link.is-active");
  if (!indicator) return;
  const CLE = "tadanoNavIndicator";

  function placer(cible, anime = true) {
    if (!cible || cible.offsetParent === null) {
      indicator.classList.remove("is-visible");
      return;
    }
    indicator.classList.toggle("is-instant", !anime);
    indicator.style.width = `${cible.offsetWidth}px`;
    indicator.style.height = `${cible.offsetHeight}px`;
    indicator.style.transform = `translate(${cible.offsetLeft}px, ${cible.offsetTop}px)`;
    indicator.classList.add("is-visible");
  }

  // Départ : position mémorisée de la page précédente, puis glissement
  let depart = null;
  try {
    depart = JSON.parse(sessionStorage.getItem(CLE) || "null");
    sessionStorage.removeItem(CLE);
  } catch (err) {
    /* stockage indisponible */
  }
  if (depart && active) {
    indicator.classList.add("is-instant", "is-visible");
    indicator.style.width = `${depart.w}px`;
    indicator.style.height = `${active.offsetHeight}px`;
    indicator.style.transform = `translate(${depart.x}px, ${active.offsetTop}px)`;
    requestAnimationFrame(() => requestAnimationFrame(() => placer(active)));
  } else {
    placer(active, false);
  }

  links.querySelectorAll(".site-navbar__link").forEach((lien) => {
    lien.addEventListener("mouseenter", () => placer(lien));
    lien.addEventListener("focus", () => placer(lien));
    lien.addEventListener("click", () => {
      if (!active) return;
      try {
        sessionStorage.setItem(
          CLE,
          JSON.stringify({ x: active.offsetLeft, w: active.offsetWidth }),
        );
      } catch (err) {
        /* stockage indisponible */
      }
    });
  });
  links.addEventListener("mouseleave", () => placer(active));
  links.addEventListener("focusout", (e) => {
    if (!links.contains(e.relatedTarget)) placer(active);
  });

  // Recalage après chargement de la police et au redimensionnement
  document.fonts?.ready.then(() => placer(active, false));
  window.addEventListener("resize", () => placer(active, false), { passive: true });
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

/* Focus clavier des calques (fenêtres + lightbox) : il entre dans le calque
   à l'ouverture, y reste (Tab / Maj+Tab), puis revient sur l'élément d'origine */
const SELECTEUR_FOCUSABLE =
  'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

function elementsFocusables(conteneur) {
  return [...conteneur.querySelectorAll(SELECTEUR_FOCUSABLE)].filter(
    (el) =>
      !el.closest(".form-trap, [hidden], [aria-hidden='true']") &&
      el.getClientRects().length > 0,
  );
}

function focusDansCalque(el) {
  const essayer = () => {
    if (!el.classList.contains("is-open") || el.contains(document.activeElement)) return;
    const cible = elementsFocusables(el)[0];
    cible?.focus({ preventScroll: true });
  };
  setTimeout(essayer, 60);
  setTimeout(essayer, 320); // après l'animation d'ouverture
}

function setOverlayVisible(el, visible) {
  if (visible && !el.classList.contains("is-open")) {
    const actif = document.activeElement;
    if (actif && actif !== document.body && !el.contains(actif)) el.__opener = actif;
  }
  el.classList.toggle("is-open", visible);
  el.setAttribute("aria-hidden", String(!visible));

  if (visible) {
    focusDansCalque(el);
  } else if (el.contains(document.activeElement) || document.activeElement === document.body) {
    // Rend le focus : au calque encore ouvert dessous, sinon à l'élément d'origine
    const opener = el.__opener;
    setTimeout(() => {
      const dessus = overlayStack.length
        ? document.getElementById(overlayStack[overlayStack.length - 1])
        : null;
      if (dessus && dessus !== el) focusDansCalque(dessus);
      else if (opener?.isConnected) opener.focus({ preventScroll: true });
    }, 0);
  }
}

// Tab / Maj+Tab restent dans le calque du dessus
document.addEventListener("keydown", (e) => {
  if (e.key !== "Tab" || !overlayStack.length) return;
  const calque = document.getElementById(overlayStack[overlayStack.length - 1]);
  if (!calque) return;
  const focusables = elementsFocusables(calque);
  if (!focusables.length) return;
  const premier = focusables[0];
  const dernier = focusables[focusables.length - 1];
  if (!calque.contains(document.activeElement)) {
    e.preventDefault();
    premier.focus();
  } else if (e.shiftKey && document.activeElement === premier) {
    e.preventDefault();
    dernier.focus();
  } else if (!e.shiftKey && document.activeElement === dernier) {
    e.preventDefault();
    premier.focus();
  }
});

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

// Actions à faire une seule fois, juste avant la première ouverture d'une fenêtre
const avantOuverture = {};

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal || modal.classList.contains("is-open")) return;
  avantOuverture[id]?.();
  delete avantOuverture[id];
  setOverlayVisible(modal, true);
  pushOverlay(id);
}

function closeModal(id, fromPopState = false) {
  const modal = document.getElementById(id);
  if (!modal || !modal.classList.contains("is-open")) return;
  setOverlayVisible(modal, false);
  popOverlay(id, fromPopState);
  modal.dispatchEvent(new CustomEvent("fenetre-fermee"));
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

// Modèle 3D d'une réalisation, à la place de la photo agrandie.
// Le <model-viewer> est créé (et le .glb chargé) seulement à la demande
function afficherPhotoEn3D(actif) {
  const lightbox = document.getElementById("lightbox");
  const cadre = document.getElementById("lightbox3d");
  const bouton = document.getElementById("lightbox3dBtn");
  if (!lightbox || !cadre || !bouton) return;

  cadre.innerHTML = "";
  if (actif) {
    const mv = document.createElement("model-viewer");
    const attributs = {
      src: bouton.dataset.modele3d,
      alt: `${document.getElementById("lightbox-img").alt} — modèle 3D`,
      "camera-controls": "",
      "disable-pan": "",
      "touch-action": "none",
      "camera-orbit": "35deg 65deg 115%",
      "max-camera-orbit": "auto 90deg 160%",
      "interaction-prompt": "none",
      "tone-mapping": "commerce",
      "shadow-intensity": "0.7",
      "environment-image": "neutral",
      exposure: "0.8",
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      attributs["auto-rotate"] = "";
      attributs["rotation-per-second"] = "14deg";
    }
    Object.entries(attributs).forEach(([nom, valeur]) =>
      mv.setAttribute(nom, valeur),
    );
    const message = document.createElement("p");
    message.className = "lightbox__3d-message";
    message.setAttribute("role", "status");
    message.textContent = "Chargement du modèle 3D…";
    mv.addEventListener("load", () => message.remove());
    mv.addEventListener("error", () => {
      message.textContent = "Le modèle 3D n'a pas pu être chargé.";
    });
    cadre.append(mv, message);

    // Plaque à deux faces : bouton affiché si le .glb contient les animations
    const boutonRetourner = document.createElement("button");
    boutonRetourner.type = "button";
    boutonRetourner.className = "viewer-hint viewer-turn lightbox__turn";
    boutonRetourner.textContent = "Retourner la plaque";
    boutonRetourner.hidden = true;
    cadre.append(boutonRetourner);
    const noms = { versArriere: "Retourner", versAvant: "Remettre" };
    const retournement = initRetournement(mv, boutonRetourner, () =>
      Object.values(noms).every((nom) => mv.availableAnimations?.includes(nom))
        ? noms
        : null,
    );
    mv.addEventListener("load", () => retournement.reinitialiser(false));
  }
  cadre.hidden = !actif;
  lightbox.classList.toggle("is-3d", actif);
  bouton.textContent = actif ? "Revoir la photo" : "Voir en 3D";
}

// Vidéo d'une réalisation, à la place de la photo agrandie (qui reste affichée
// si la vidéo ne peut pas être lue). Créée, donc chargée, seulement à la demande
function afficherPhotoEnVideo(src) {
  const lightbox = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  lightbox.querySelector("video")?.remove();
  lightbox.classList.toggle("is-video", Boolean(src));
  if (!src) return;

  const video = document.createElement("video");
  video.className = "lightbox__img";
  video.poster = img.src;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute("aria-label", `${img.alt} — vidéo sans son`);
  // « Réduire les animations » : c'est le visiteur qui lance la vidéo
  const animer = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  video.autoplay = animer;
  video.controls = !animer;
  video.addEventListener("error", () => {
    if (video.isConnected) afficherPhotoEnVideo("");
  });
  video.src = src;
  img.after(video);
}

function openLightbox(
  src,
  caption = "",
  similar = null,
  modele3d = "",
  video = "",
) {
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

  // Bouton « Voir en 3D » (réalisations avec modele3d)
  const btn3d = document.getElementById("lightbox3dBtn");
  if (btn3d) {
    btn3d.hidden = !modele3d;
    btn3d.dataset.modele3d = modele3d;
  }
  afficherPhotoEn3D(false);
  afficherPhotoEnVideo(video);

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
    afficherPhotoEn3D(false);
    afficherPhotoEnVideo("");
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

// Image affichée dans les cartes et la galerie (le zoom garde la photo d'origine)
function portfolioThumbSrc(item) {
  return resolvePortfolioSrc(item.vignette ? `vignettes/${item.file}` : item.file);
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
    data-modele3d="${escapeHtml(item.modele3d || "")}"
    data-video="${escapeHtml(item.video || "")}"
    data-similar-type="${contactTypeFor(item)}"
    data-similar-subject="${title}"`;
}

// Étiquette des réalisations à voir aussi en 3D ou en vidéo
function portfolioBadge3d(item) {
  const texte = item.modele3d ? "3D" : item.video ? "Vidéo" : "";
  return texte ? `<span class="badge-3d">${texte}</span>` : "";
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

  const recentes = realisationsParDate();
  const featured = recentes.filter((item) => item.featured);
  const items = (featured.length ? featured : recentes).slice(0, 4);

  previewEl.innerHTML = items
    .map(
      (item) => `
        <figure class="work-tile" ${portfolioTileAttrs(item)}>
          <img
            src="${escapeHtml(portfolioThumbSrc(item))}"
            width="600"
            height="750"
            loading="lazy"
            alt="${portfolioAlt(item)}"
          />
          ${portfolioBadge3d(item)}
          <figcaption class="work-tile__caption">
            <span class="work-tile__cat">${escapeHtml(item.cat || "")}</span>
            <span class="work-tile__title">${escapeHtml(item.title || "")}</span>
          </figcaption>
        </figure>
      `,
    )
    .join("");
}

// Tirage au hasard « stable » : même graine = même résultat (ex. toute la journée)
function melangeAvecGraine(liste, graine) {
  // Brasse la graine : deux jours qui se suivent donnent des tirages bien différents
  let etat = Math.imul((graine ^ 0x9e3779b9) >>> 0, 0x85ebca6b) >>> 0;
  etat = Math.imul(etat ^ (etat >>> 13), 0xc2b2ae35) >>> 0;
  const hasard = () => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// Graine du tirage pour une date donnée (jour ou heure selon le réglage)
function graineApercu(date) {
  const jour =
    date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  if (APERCU_REALISATIONS === "jour") return jour;
  if (APERCU_REALISATIONS === "heure") return jour * 100 + date.getHours();
  if (APERCU_REALISATIONS === "visite") return Math.floor(Math.random() * 1e9);
  return undefined;
}

function choixApercuRealisations() {
  const maintenant = new Date();
  const graine = graineApercu(maintenant);
  const candidates = REALISATIONS_PORTFOLIO.filter((item) => item.apercu !== false);
  if (graine === undefined || candidates.length < 3) return realisationsParDate(candidates);

  const tirage = melangeAvecGraine(candidates, graine);
  // Évite de remontrer exactement la même paire que la période précédente
  if (APERCU_REALISATIONS !== "visite") {
    const pas = APERCU_REALISATIONS === "heure" ? 3600000 : 86400000;
    const avant = graineApercu(new Date(maintenant.getTime() - pas));
    const veille = melangeAvecGraine(candidates, avant).slice(0, 2);
    const memePaire = tirage.slice(0, 2).every((item) => veille.includes(item));
    if (memePaire) [tirage[1], tirage[2]] = [tirage[2], tirage[1]];
  }
  return tirage;
}

// Carte « Mes réalisations » de l'accueil : aperçu selon APERCU_REALISATIONS
function initRealisationsCard() {
  const stack = document.getElementById("realisationsStack");
  if (!stack) return;
  const [premiere, deuxieme] = choixApercuRealisations();
  const front = stack.querySelector(".card-stack__img--front");
  const back = stack.querySelector(".card-stack__img--back");
  [
    [front, premiere],
    [back, deuxieme],
  ].forEach(([img, item]) => {
    if (!img || !item) return;
    img.src = portfolioThumbSrc(item);
    img.alt = item.alt || item.title || "Réalisation Tadano Craft";
  });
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
    const recentes = realisationsParDate();
    const visibleItems =
      activeCat === "Tous"
        ? recentes
        : recentes.filter((item) => item.cat === activeCat);

    gridEl.innerHTML = visibleItems
      .map((item) => {
        const src = escapeHtml(portfolioThumbSrc(item));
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
            ${portfolioBadge3d(item)}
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
              aria-pressed="${cat === activeCat}"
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
          pill.setAttribute("aria-pressed", String(isSelected));
        });
        renderItems();
      });
    } else {
      filtersEl.hidden = true;
    }
  }

  // Photos chargées seulement à la première ouverture de la fenêtre
  avantOuverture.modalRealisations = renderItems;
}

/* ==========================================================================
   6. CARROUSEL 3D & BOUCLIER ANTI-BLOCAGE DU SCROLL SUR MOBILE
   ========================================================================== */
// Bouton « Retourner la plaque » : joue l'animation du GLB (comme pages/sur-mesure.html).
// animations() renvoie { versArriere, versAvant }, ou rien si le modèle n'en a pas
// (le bouton reste alors masqué)
function initRetournement(viewer, bouton, animations) {
  const cadrageRepos = viewer.getAttribute("camera-orbit");
  const distanceRepos = cadrageRepos.split(" ")[2];
  const rotationAuto =
    viewer.hasAttribute("auto-rotate") &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let faceArriere = false;
  let enAnimation = false;
  let cible = null;
  let securite = null;
  let reprise = null;

  // Pose au repos = 1re image de l'animation suivante (face avant ou arrière)
  function poseRepos() {
    const noms = animations();
    if (!noms) return;
    viewer.pause();
    viewer.animationName = faceArriere ? noms.versAvant : noms.versArriere;
    viewer.currentTime = 0;
  }

  // Ramène la plaque face au visiteur par le plus court chemin
  function cadrerDeFace(distance, hausse) {
    const tour = 2 * Math.PI;
    const actuel = viewer.getCameraOrbit().theta;
    let ecart = (Math.PI / 3 + viewer.turntableRotation - actuel) % tour;
    if (ecart > Math.PI) ecart -= tour;
    if (ecart < -Math.PI) ecart += tour;
    viewer.cameraOrbit = `${actuel + ecart}rad 75deg ${distance}`;
    viewer.cameraTarget = `${cible.x}m ${cible.y + hausse}m ${cible.z}m`;
  }

  function finRetournement() {
    if (!enAnimation) return;
    clearTimeout(securite);
    enAnimation = false;
    faceArriere = !faceArriere;
    poseRepos();
    cadrerDeFace(distanceRepos, 0);
    bouton.disabled = false;
    // Un temps d'arrêt pour voir la face, puis la rotation reprend
    reprise = setTimeout(() => {
      viewer.autoRotate = rotationAuto;
    }, 2500);
  }

  function reinitialiser(recadrer) {
    clearTimeout(securite);
    clearTimeout(reprise);
    enAnimation = false;
    faceArriere = false;
    cible = null;
    if (bouton) {
      bouton.hidden = !animations();
      bouton.disabled = recadrer; // nouveau modèle : actif une fois chargé
    }
    if (recadrer) {
      viewer.autoRotate = rotationAuto;
      viewer.resetTurntableRotation(0); // le modèle arrive de face
      viewer.cameraOrbit = cadrageRepos;
      viewer.cameraTarget = "auto auto auto";
    }
  }

  bouton?.addEventListener("click", () => {
    if (enAnimation || !viewer.loaded || !animations()) return;
    enAnimation = true;
    bouton.disabled = true;
    clearTimeout(reprise);
    viewer.autoRotate = false;
    cible ||= viewer.getCameraTarget();
    poseRepos();
    // Plus large et un peu plus haut : la plaque se soulève pendant l'animation
    cadrerDeFace("145%", 0.03);
    viewer.play({ repetitions: 1 });
    // Sécurité : si l'animation ne se termine pas (onglet masqué…), on finit quand même
    securite = setTimeout(
      finRetournement,
      (viewer.duration || 2.3) * 1000 + 1500,
    );
  });

  viewer.addEventListener("finished", finRetournement);
  viewer.addEventListener("load", () => {
    if (enAnimation) return;
    poseRepos();
    if (bouton) bouton.disabled = false;
  });

  return { reinitialiser };
}

function initStudio3DCarousel() {
  const viewerCard = document.getElementById("viewerCard");
  const viewer = document.getElementById("studioModelViewer");
  const scrollGuard = document.getElementById("viewerScrollGuard");
  const hintBtn = document.getElementById("viewerHintBtn");
  const hintText = document.getElementById("viewerHintText");
  const posterEl = document.getElementById("viewerPoster");
  const tagEl = document.getElementById("viewerModelTag");
  const titleEl = document.getElementById("viewerModelTitle");
  const priceEl = document.getElementById("viewerModelPrice");
  const linkEl = document.getElementById("viewerModelLink");
  const counterEl = document.getElementById("viewerCounter");
  const prevBtn = document.getElementById("viewerPrevBtn");
  const nextBtn = document.getElementById("viewerNextBtn");
  const dotsContainer = document.getElementById("viewerDots");
  const turnBtn = document.getElementById("viewerTurnBtn");

  if (!viewer || MODELS_3D.length === 0) return;

  viewerCard?.classList.toggle("is-single", MODELS_3D.length === 1);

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

  const retournement = initRetournement(
    viewer,
    turnBtn,
    () => MODELS_3D[currentIndex].retourner,
  );

  function showModel(index, animate = true) {
    currentIndex = (index + MODELS_3D.length) % MODELS_3D.length;
    const item = MODELS_3D[currentIndex];

    // Nouveau modèle : face avant, cadrage et rotation de départ
    retournement.reinitialiser(animate);

    if (tagEl) tagEl.textContent = item.etiquette || "À personnaliser";
    if (titleEl) titleEl.textContent = item.title;
    if (priceEl) priceEl.textContent = item.prix;
    if (linkEl) linkEl.href = item.lien;
    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${MODELS_3D.length}`;
    }
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentIndex);
    });

    const loadModel = () => {
      if (posterEl) {
        posterEl.hidden = !item.affiche;
        if (item.affiche) posterEl.src = item.affiche;
      }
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

  prevBtn?.addEventListener("click", () => showModel(currentIndex - 1));
  nextBtn?.addEventListener("click", () => showModel(currentIndex + 1));

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      showModel(Number(dot.dataset.index));
    });
  });
}

// Carte du chevalet sur téléphone : mêmes modèles (MODELS_3D), flèches et bouton
// « Retourner la plaque ». Le contenu de départ est déjà dans index.html
function initCarteTelephone() {
  const viewer = document.getElementById("customTeaserViewer");
  const carte = viewer?.closest(".custom-card");
  const nav = document.getElementById("customNav");
  if (!viewer || !carte) return;

  let index = 0;
  const retournement = initRetournement(
    viewer,
    document.getElementById("customTurnBtn"),
    () => MODELS_3D[index].retourner,
  );
  retournement.reinitialiser(false);
  if (!nav || MODELS_3D.length < 2) return;

  nav.hidden = false;
  nav.addEventListener("click", (e) => {
    const bouton = e.target.closest("[data-pas]");
    if (!bouton) return;
    index =
      (index + Number(bouton.dataset.pas) + MODELS_3D.length) %
      MODELS_3D.length;
    const item = MODELS_3D[index];
    retournement.reinitialiser(true);
    viewer.setAttribute("src", item.src);
    viewer.setAttribute("alt", item.alt);
    carte.href = item.lien;
    carte.querySelector(".custom-card__title").textContent = item.title;
    carte.querySelector(".custom-card__text.phone-only").textContent =
      item.texte;
    carte.querySelector(".custom-card__price").textContent = item.prix;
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

  let modeleChoisi = ""; // choix déjà coché à l'étape 2 (configurateur, « Mes services »)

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

    if (current === 3) ajusterDescription();
    if (current === lastStep) updateRecap();
    form.closest(".modal-dialog")?.scrollTo({ top: 0 });
    if (focus) {
      steps[current - 1]
        .querySelector(".form-step__question")
        ?.focus({ preventScroll: true });
    }
  }

  // Message pré-rempli : le champ s'agrandit pour montrer aussi la dernière
  // ligne, à compléter (« Mon texte / logo / lien à intégrer »)
  function ajusterDescription() {
    inputProjet.style.height = "";
    const manque = inputProjet.scrollHeight - inputProjet.clientHeight;
    if (manque > 0) {
      inputProjet.style.height = `${Math.min(inputProjet.offsetHeight + manque, 280)}px`;
    }
  }

  function renderPrecisions() {
    const key = checkedInput("etape_type")?.dataset.precisions;
    const options = CONTACT_PRECISIONS[key] || [];
    // Modèle du configurateur : choix ajouté en premier à la liste PLV
    const ajout =
      key === "plv" && modeleChoisi && !options.includes(modeleChoisi);
    precisionChips.innerHTML = (ajout ? [modeleChoisi, ...options] : options)
      .map(
        (opt) => `
          <label class="chip">
            <input type="radio" name="etape_precision" value="${escapeHtml(opt)}" class="sr-only"${opt === modeleChoisi ? " checked" : ""} />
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
    if (n === 3 && !TadanoValidator.validateText(inputProjet, 5)) {
      montrerPremiereErreur(form);
      return false;
    }
    return true;
  }

  function nextStep() {
    if (validateStep(current)) goToStep(current + 1);
  }

  function resetStepper() {
    form.reset();
    modeleChoisi = "";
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
    if (!validEmail || !validPhone) {
      montrerPremiereErreur(form);
      return;
    }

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
    afficherErreurEnvoi(form, false);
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
        successMsg.focus({ preventScroll: true });
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;

        setTimeout(() => {
          closeModal("modalContact");
          setTimeout(resetStepper, 400);
        }, 5000);
      })
      .catch((error) => {
        console.error("Erreur d'envoi :", error);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        afficherErreurEnvoi(form, true);
      });
  });

  goToStep(1, false);

  return {
    // Pré-sélectionne le type, propose les précisions (étape 2)
    // et commence la description avec le projet de référence
    // (modele : support déjà choisi dans le configurateur, coché d'avance)
    prefill(type, subject, modele = "") {
      resetStepper();
      modeleChoisi = modele;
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
  afficherPhotoEn3D(false);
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
  initRealisationsCard();
  initWorkPreview();
  initStudio3DCarousel();
  contactStepper = initContactStepper();

  // Chevalet de l'accueil (bloc 3D du haut, ou carte sur téléphone) : les
  // couleurs par défaut sont déjà dans le fichier GLB
  const animationsReduites = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  document.querySelectorAll("[data-chevalet-vitrine]").forEach((vitrine) => {
    if (animationsReduites) vitrine.removeAttribute("auto-rotate");
  });

  initCarteTelephone();

  // Ancres directes : tadanocraft.com/#devis (ancien lien : #sur-mesure), /#services, /#realisations,
  // /#galerie (fenêtre « Mes réalisations »),
  // /#devis-design, /#devis-impression3d, /#devis-plv (formulaire pré-rempli)
  const hash = window.location.hash;
  if (/^#(devis|sur-mesure|services|galerie)/.test(hash)) {
    // Ancre consommée : la fenêtre ne se rouvre pas à l'actualisation
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
  }
  const devisMatch = hash.match(/^#devis-(design|impression3d|plv|autre)$/);
  if (devisMatch && contactStepper) {
    // Modèle et message préparés par le configurateur de pages/sur-mesure.html
    try {
      const message = sessionStorage.getItem("tadanoDevisMessage");
      const modele = sessionStorage.getItem("tadanoDevisModele") || "";
      sessionStorage.removeItem("tadanoDevisModele");
      contactStepper.prefill(devisMatch[1], "", modele);
      if (message) {
        document.getElementById("inputProjet").value = message;
        sessionStorage.removeItem("tadanoDevisMessage");
      }
    } catch (err) {
      /* stockage indisponible : formulaire sans message */
      contactStepper.prefill(devisMatch[1]);
    }
    openModal("modalContact");
  } else if (hash === "#devis" || hash === "#sur-mesure") {
    openModal("modalContact");
  } else if (hash === "#services") {
    openModal("modalServices");
  } else if (hash === "#galerie") {
    openModal("modalRealisations");
  } else if (
    hash === "#personnalisables" &&
    window.matchMedia("(min-width: 48em)").matches
  ) {
    // Section réservée au téléphone : ailleurs, le chevalet est dans le bloc 3D
    document.getElementById("viewerCard")?.scrollIntoView({ block: "center" });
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
      // « Demander un devis » d'un service : type (et précision) déjà choisis
      const { devisType, devisPrecision } = switchTrigger.dataset;
      if (devisType) contactStepper?.prefill(devisType, "", devisPrecision);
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

    if (e.target.closest("#lightbox3dBtn")) {
      const enPhoto = !document
        .getElementById("lightbox")
        .classList.contains("is-3d");
      afficherPhotoEn3D(enPhoto);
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
        lightboxTrigger.dataset.modele3d,
        lightboxTrigger.dataset.video,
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

  // D. Rotation aléatoire de la vidéo d'en-tête
  const heroGif = document.getElementById("heroGif");
  if (heroGif) {
    const gifs = [
      "media/videos/igor-freitas-mesa.webm",
      "media/videos/eb50875a68b04b0480fa929af2c7547c.webm",
      "media/videos/0add5a26394fa458118f96c0bb49e840.webm",
    ];
    // « Réduire les animations » : image fixe
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroGif.autoplay = false;
    }
    heroGif.src = gifs[Math.floor(Math.random() * gifs.length)];
  }
});
