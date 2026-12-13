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
const MODELS_3D = [
  {
    src: "media/3d/plaquette tadano v2.glb",
    title: "Plaquette Tadano Craft",
    alt: "Plaquette Tadano Craft — Modèle 3D interactif",
  },
  {
    src: "media/3d/Jacob Haute Coiffure_Présentoir-02.glb",
    title: "Présentoir Jacob Haute Coiffure",
    alt: "Présentoir 3D personnalisé Jacob Haute Coiffure — Tadano Craft",
  },
];

// Liste express « Mes Réalisations » : 1 ligne = 1 photo dans la galerie !
// Dossier par défaut : media/images/realisations/
const REALISATIONS_PORTFOLIO = [
  {
    file: "Pierret_Camionette.webp",
    title: "Lettrage & habillage utilitaire — Pierret",
    cat: "Design 2D",
    alt: "Design graphique et lettrage publicitaire sur camionnette Pierret — Tadano Craft",
  },
  {
    file: "JHC_Chevalet.webp",
    title: "Présentoir comptoir avec QR code prise de RDV",
    cat: "Impression 3D",
    alt: "Présentoir comptoir imprimé en 3D avec QR code prise de RDV — Tadano Craft Charleroi",
  },
  {
    file: "boite-refermable.webp",
    title: "Boîte de rangement texturée — Impression 3D",
    cat: "Impression 3D",
    alt: "Conception et impression 3D d'une boîte refermable sur mesure — Tadano Craft",
  },
  {
    file: "Print-my-car.webp",
    title: "Plaque déco en relief — Print My Car",
    cat: "Impression 3D",
    alt: "Modélisation et impression 3D automobile Print My Car — Tadano Craft",
  },
  {
    file: "pot-de-pates-orange.webp",
    title: "Pot de rangement sur mesure (Orange) — Impression 3D",
    cat: "Impression 3D",
    alt: "Pot de rangement alimentaire orange conçu et imprimé en 3D — Tadano Craft Charleroi",
  },
  {
    file: "pot-de-pates-vert.webp",
    title: "Pot de rangement sur mesure (Vert) — Impression 3D",
    cat: "Impression 3D",
    alt: "Pot de rangement alimentaire vert conçu et imprimé en 3D — Tadano Craft Charleroi",
  },
  {
    file: "Tadano-Craft_Porte-cle.webp",
    title: "Porte-clés bicolore sur mesure — Tadano Craft",
    cat: "Impression 3D",
    alt: "Porte-clés personnalisé imprimé en 3D aux couleurs Tadano Craft",
  },
  {
    file: "ventilation.webp",
    title: "Grille de ventilation technique — Pièce 3D sur mesure",
    cat: "Impression 3D",
    alt: "Pièce de ventilation technique conçue et imprimée en 3D sur mesure — Tadano Craft",
  },
  {
    file: "Grand-Visuel-Noel.webp",
    title: "Habillage vitrine grand format — Édition Noël",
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

function containsForbiddenWord(str) {
  const clean = normalizeText(str);
  return MOTS_INTERDITS.some((word) => {
    const regex = new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`, "i");
    return regex.test(clean);
  });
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

/* ==========================================================================
   3. COMPOSANT HEADER UNIQUE (<tadano-header>)
   ========================================================================== */
class TadanoHeader extends HTMLElement {
  connectedCallback() {
    const inPages = window.location.pathname.includes("/pages/");
    const base = inPages ? "../" : "";
    const pagesBase = inPages ? "" : "pages/";

    const isBoutique = window.location.pathname.includes("boutique.html");
    const isLegal = window.location.pathname.includes("mentions-legales.html");
    const isHome = !isBoutique && !isLegal;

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
              width="180"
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

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal || modal.classList.contains("is-open")) return;

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");

  removeFromStack(id);
  overlayStack.push(id);
  syncBodyScroll();

  if (window.history && window.history.pushState) {
    window.history.pushState({ tadanoDepth: overlayStack.length }, "");
  }
}

function closeModal(id, fromPopState = false) {
  const modal = document.getElementById(id);
  if (!modal || !modal.classList.contains("is-open")) return;

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  removeFromStack(id);
  syncBodyScroll();

  if (
    !fromPopState &&
    window.history.state &&
    typeof window.history.state.tadanoDepth === "number" &&
    window.history.state.tadanoDepth > overlayStack.length
  ) {
    ignoreNextPopState = true;
    window.history.back();
  }
}

function switchModal(fromId, toId) {
  const fromModal = document.getElementById(fromId);
  const toModal = document.getElementById(toId);
  if (!toModal) return;

  if (fromModal && fromModal.classList.contains("is-open")) {
    fromModal.classList.remove("is-open");
    fromModal.setAttribute("aria-hidden", "true");
    removeFromStack(fromId);
  }

  setTimeout(() => {
    toModal.classList.add("is-open");
    toModal.setAttribute("aria-hidden", "false");
    removeFromStack(toId);
    overlayStack.push(toId);
    syncBodyScroll();

    if (window.history && window.history.replaceState) {
      window.history.replaceState({ tadanoDepth: overlayStack.length }, "");
    }
  }, 260);
}

function openLightbox(src, caption = "") {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  if (!lightbox || !lightboxImg || !src) return;

  lightboxImg.src = src;
  lightboxImg.alt = caption || "Aperçu agrandi";

  if (lightboxCaption) {
    if (caption) {
      lightboxCaption.textContent = caption;
      lightboxCaption.hidden = false;
    } else {
      lightboxCaption.textContent = "";
      lightboxCaption.hidden = true;
    }
  }

  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");

  if (overlayStack[overlayStack.length - 1] !== "lightbox") {
    overlayStack.push("lightbox");
    syncBodyScroll();

    if (window.history && window.history.pushState) {
      window.history.pushState({ tadanoDepth: overlayStack.length }, "");
    }
  }
}

function closeLightbox(fromPopState = false) {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  if (!lightbox || !lightboxImg || !lightbox.classList.contains("is-open")) {
    return;
  }

  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");

  removeFromStack("lightbox");
  syncBodyScroll();

  if (
    !fromPopState &&
    window.history.state &&
    typeof window.history.state.tadanoDepth === "number" &&
    window.history.state.tadanoDepth > overlayStack.length
  ) {
    ignoreNextPopState = true;
    window.history.back();
  }

  setTimeout(() => {
    if (!lightbox.classList.contains("is-open")) {
      lightboxImg.src = "";
      if (lightboxCaption) {
        lightboxCaption.textContent = "";
        lightboxCaption.hidden = true;
      }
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

  const topOverlay = overlayStack[overlayStack.length - 1];
  if (!topOverlay) return;

  if (topOverlay === "lightbox") {
    closeLightbox(true);
  } else {
    closeModal(topOverlay, true);
  }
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
        const seoAlt = escapeHtml(
          item.alt ||
            `${item.title || "Création sur mesure"} — Réalisation ${item.cat || "Design & 3D"} par Tadano Craft à Charleroi`,
        );

        return `
          <figure
            class="masonry-item"
            role="button"
            tabindex="0"
            data-lightbox-src="${src}"
            data-lightbox-caption="${title}"
          >
            <img
              src="${src}"
              width="800"
              height="800"
              loading="lazy"
              alt="${seoAlt}"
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

  dotsContainer.innerHTML = MODELS_3D.map(
    (model, idx) =>
      `<button type="button" class="viewer-dot ${idx === 0 ? "is-active" : ""}" data-index="${idx}" aria-label="Afficher ${escapeHtml(model.title)}"></button>`,
  ).join("");

  const dots = dotsContainer.querySelectorAll(".viewer-dot");

  function showModel(index) {
    currentIndex = (index + MODELS_3D.length) % MODELS_3D.length;
    const item = MODELS_3D[currentIndex];

    viewer.classList.add("is-switching");
    titleEl.textContent = item.title;
    counterEl.textContent = `${currentIndex + 1} / ${MODELS_3D.length}`;

    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentIndex);
    });

    setTimeout(() => {
      viewer.setAttribute("src", item.src);
      viewer.setAttribute("alt", item.alt);
      setTimeout(() => viewer.classList.remove("is-switching"), 600);
    }, 150);
  }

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

/* ==========================================================================
   7. INITIALISATION GLOBALE AU CHARGEMENT DE LA PAGE
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initPortfolioGallery();
  initStudio3DCarousel();

  if (window.location.hash === "#sur-mesure") {
    openModal("modalContact");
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

    const lightboxTrigger = e.target.closest("[data-lightbox-src]");
    if (lightboxTrigger) {
      openLightbox(
        lightboxTrigger.dataset.lightboxSrc,
        lightboxTrigger.dataset.lightboxCaption || "",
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

    if (e.key === "Escape") {
      const topOverlay = overlayStack[overlayStack.length - 1];
      if (!topOverlay) return;

      if (topOverlay === "lightbox") {
        closeLightbox();
      } else {
        closeModal(topOverlay);
      }
    }
  });

  // D. Envoi du formulaire de contact sur mesure
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const inputProjet = document.getElementById("inputProjet");
    const inputEmail = document.getElementById("inputEmail");
    const inputPhone = document.getElementById("inputPhone");

    if (inputProjet)
      inputProjet.addEventListener("blur", () =>
        TadanoValidator.validateText(inputProjet, 5),
      );
    if (inputEmail)
      inputEmail.addEventListener("blur", () =>
        TadanoValidator.validateEmail(inputEmail),
      );
    if (inputPhone)
      inputPhone.addEventListener("blur", () =>
        TadanoValidator.validatePhone(inputPhone, false),
      );

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const validProjet = TadanoValidator.validateText(inputProjet, 5);
      const validEmail = TadanoValidator.validateEmail(inputEmail);
      const validPhone = TadanoValidator.validatePhone(inputPhone, false);

      if (!validProjet || !validEmail || !validPhone) return;

      const submitBtn = document.getElementById("submitBtn");
      const successMsg = document.getElementById("successMsg");
      const originalText = submitBtn.textContent;

      submitBtn.textContent = "Envoi en cours...";
      submitBtn.disabled = true;

      fetch(STUDIO_CONFIG.urlGoogleScript, {
        method: "POST",
        body: new URLSearchParams(new FormData(this)),
        mode: "no-cors",
      })
        .then(() => {
          if (successMsg) successMsg.hidden = false;
          contactForm.reset();
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;

          setTimeout(() => {
            if (successMsg) successMsg.hidden = true;
            closeModal("modalContact");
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
  }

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

    function animateMagneticBtn() {
      const ease = targetX === 0 && targetY === 0 ? 0.08 : 0.12;
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;

      if (
        Math.abs(targetX - currentX) > 0.05 ||
        Math.abs(targetY - currentY) > 0.05
      ) {
        magneticBtn.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
        if (magneticText) {
          magneticText.style.transform = `translate3d(${(currentX * 0.25).toFixed(2)}px, ${(currentY * 0.25).toFixed(2)}px, 0)`;
        }
        rafId = requestAnimationFrame(animateMagneticBtn);
      } else {
        currentX = targetX;
        currentY = targetY;
        magneticBtn.style.transform =
          targetX === 0 && targetY === 0
            ? "translate3d(0, 0, 0)"
            : `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
        if (magneticText) {
          magneticText.style.transform =
            targetX === 0 && targetY === 0
              ? "translate3d(0, 0, 0)"
              : `translate3d(${(currentX * 0.25).toFixed(2)}px, ${(currentY * 0.25).toFixed(2)}px, 0)`;
        }
        rafId = null;
      }
    }

    function startMagneticLoop() {
      if (rafId === null) {
        rafId = requestAnimationFrame(animateMagneticBtn);
      }
    }

    window.addEventListener(
      "mousemove",
      (e) => {
        if (window.innerWidth < 1024) {
          if (targetX !== 0 || targetY !== 0) {
            targetX = 0;
            targetY = 0;
            startMagneticLoop();
          }
          return;
        }

        const rect = magneticBtn.getBoundingClientRect();
        const margin = 32;
        const isNear =
          e.clientX >= rect.left - margin &&
          e.clientX <= rect.right + margin &&
          e.clientY >= rect.top - margin &&
          e.clientY <= rect.bottom + margin;

        if (isNear) {
          const btnCenterX = rect.left + rect.width / 2;
          const btnCenterY = rect.top + rect.height / 2;
          targetX = Math.max(-8, Math.min(8, (e.clientX - btnCenterX) * 0.14));
          targetY = Math.max(-5, Math.min(5, (e.clientY - btnCenterY) * 0.14));
          startMagneticLoop();
        } else if (targetX !== 0 || targetY !== 0) {
          targetX = 0;
          targetY = 0;
          startMagneticLoop();
        }
      },
      { passive: true },
    );

    document.addEventListener("mouseleave", () => {
      if (targetX !== 0 || targetY !== 0) {
        targetX = 0;
        targetY = 0;
        startMagneticLoop();
      }
    });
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
