"use strict";

/* ==========================================================================
   LA BOUTIQUE EN BREF
   Tout se gère dans le Google Sheet : objets, prix, tailles, couleurs, stock
   (voir son onglet « Mode d'emploi »). Ce fichier lit le tableau et :
   1. affiche une carte par objet ;
   2. ouvre la fenêtre « Personnaliser » (tailles, couleurs, aperçu 3D) ;
   3. ouvre le formulaire de commande et l'envoie avec un numéro TC-…
   Les formes 3D sont dessinées par js/boutique-formes.js.
   ========================================================================== */

/* ==========================================================================
   1. RÉGLAGES
   ========================================================================== */
const CONFIG_BOUTIQUE = {
  // true : les objets du Google Sheet sont en ligne et les commandes partent
  // pour de vrai (sauf les objets « Test », visibles seulement en local).
  // false : le site en ligne affiche « en préparation », et sur l'ordinateur
  // les commandes sont simulées.
  ouverte: true,

  // Onglets « Catalogue » et « Couleurs » du Google Sheet de la boutique
  urlCatalogueCSV:
    "https://docs.google.com/spreadsheets/d/1ISoO6wsp-iYTCqrDG3BvZAS4BKb5MdQvAA5wZ44GcQ8/export?format=csv&gid=0",
  urlCouleursCSV:
    "https://docs.google.com/spreadsheets/d/1ISoO6wsp-iYTCqrDG3BvZAS4BKb5MdQvAA5wZ44GcQ8/export?format=csv&gid=100",

  // Lien PayPal (utilisé si la colonne « Lien paiement » est vide)
  // À remplir avec un lien vérifié : vide, aucun bouton de paiement n'est montré
  lienPayPal: "",

  // IBAN professionnel
  iban: "BE00 0000 0000 0000",
};

// Page ouverte sur l'ordinateur (ou son réseau local), pas sur tadanocraft.com
const EN_LOCAL =
  /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]|$)/.test(
    window.location.hostname,
  );
const MODE_ESSAI = !CONFIG_BOUTIQUE.ouverte;

// Formes du Google Sheet : dimensions demandées au client
const FORMES_BOUTIQUE = {
  ronde: ["diametre", "hauteur"],
  rectangulaire: ["largeur", "profondeur", "hauteur"],
  aucune: ["diametre", "largeur", "profondeur", "hauteur"],
};
const NOMS_TAILLES = {
  diametre: "Diamètre",
  largeur: "Largeur",
  profondeur: "Profondeur",
  hauteur: "Hauteur",
};
const TAILLE_MIN = 20; // mm
const TAILLE_MAX = 256; // mm : limite de l'imprimante

// Couleurs de secours, seulement si l'onglet « Couleurs » ne répond pas
const COULEURS_FILAMENTS = {
  bordeaux: "#7f2b3f",
  noir: "#18181b",
  blanc: "#f4f4f5",
  "gris anthracite": "#3f3f46",
  gris: "#71717a",
  argent: "#a1a1aa",
  rouge: "#dc2626",
  bleu: "#2563eb",
  "bleu marine": "#1e3a8a",
  vert: "#16a34a",
  jaune: "#eab308",
  orange: "#ea580c",
  or: "#d4af37",
  rose: "#ec4899",
  violet: "#7c3aed",
};

/* ==========================================================================
   2. UTILITAIRES MÉDIAS, COULEURS, PRIX & CSV
   ========================================================================== */
function resolveAssetPath(path) {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("../") ||
    path.startsWith("/")
  ) {
    return path;
  }
  return window.location.pathname.includes("/pages/") ? `../${path}` : path;
}

function getProductImages(imageField) {
  return String(imageField || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map(resolveAssetPath);
}

// « Modèle 3D » -> « modele_3d » : pour comparer des mots sans se soucier
// des majuscules, des accents et des espaces
function simplifier(texte) {
  return String(texte || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_");
}

function echapper(texte) {
  const span = document.createElement("span");
  span.textContent = String(texte ?? "");
  return span.innerHTML.replace(/"/g, "&quot;");
}

function parsePriceToNumber(priceStr) {
  if (!priceStr) return 0;
  const cleaned = String(priceStr)
    .replace(/[^0-9,.-]/g, "")
    .replace(",", ".");
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

function formatEuro(amount) {
  return amount.toFixed(2).replace(".", ",") + " €";
}

// Prix affiché : « 30 € », et « 5,50 € » seulement s'il y a des centimes
function formatPrix(amount) {
  return formatEuro(amount).replace(",00", "");
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let val = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        val += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        val += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        row.push(val.trim());
        val = "";
      } else if (char === "\n" || (char === "\r" && next === "\n")) {
        if (char === "\r") i++;
        row.push(val.trim());
        if (row.some((cell) => cell !== "")) rows.push(row);
        row = [];
        val = "";
      } else {
        val += char;
      }
    }
  }
  if (val !== "" || row.length > 0) {
    row.push(val.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);
  }

  if (rows.length < 2) return [];
  const HEADER_ALIASES = { modeles_3d: "modele_3d", prix: "prix_min" };
  const headers = rows[0].map((h) => {
    const key = simplifier(h);
    return HEADER_ALIASES[key] || key;
  });

  return rows.slice(1).map((cells) => {
    const item = {};
    headers.forEach((header, idx) => {
      item[header] = cells[idx] || "";
    });
    return item;
  });
}

function getStockBadgeConfig(statutRaw) {
  const s = (statutRaw || "").toLowerCase();
  if (s.includes("rupture")) {
    return {
      label: "Rupture de stock",
      className: "product-badge--out",
      disabled: true,
    };
  }
  if (s.includes("faible")) {
    return {
      label: "Stock faible",
      className: "product-badge--low",
      disabled: false,
    };
  }
  if (s.includes("stock") || s.includes("beaucoup")) {
    return {
      label: "En stock",
      className: "product-badge--instock",
      disabled: false,
    };
  }
  return {
    label: statutRaw || "Impression sur commande",
    className: "product-badge--order",
    disabled: false,
  };
}

/* ==========================================================================
   3. LECTURE D'UN OBJET : TAILLES, COULEURS & PRIX
   ========================================================================== */
// Onglet « Couleurs » -> { noir: { nom, hex } }, seulement les couleurs en stock
function lireCouleurs(lignes) {
  const stock = {};
  lignes.forEach((ligne) => {
    const enStock = /^(true|vrai|oui|1)$/i.test(ligne.en_stock || "");
    if (!ligne.couleur || !enStock) return;
    const cle = simplifier(ligne.couleur);
    const hex = (ligne.code_couleur || "").trim();
    stock[cle] = {
      nom: ligne.couleur,
      hex: /^#[0-9a-f]{6}$/i.test(hex)
        ? hex
        : COULEURS_FILAMENTS[ligne.couleur.toLowerCase()] || "#71717a",
    };
  });
  return stock;
}

function couleursDeSecours() {
  return lireCouleurs(
    Object.entries(COULEURS_FILAMENTS).map(([couleur, code_couleur]) => ({
      couleur,
      code_couleur,
      en_stock: "oui",
    })),
  );
}

// « 60-120 » -> { min: 60, max: 120 } ; « 90 » -> { min: 90, max: 90 }
function lireTaille(cle, texte) {
  const m = String(texte).match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if (!m) throw new Error(`${NOMS_TAILLES[cle]} illisible : « ${texte} »`);
  const min = Number(m[1]);
  const max = Number(m[2] || m[1]);
  if (min < TAILLE_MIN || max > TAILLE_MAX || min > max) {
    throw new Error(`${NOMS_TAILLES[cle]} hors limites : « ${texte} »`);
  }
  return { cle, nom: NOMS_TAILLES[cle], min, max, valeur: min };
}

// Une ligne du Google Sheet -> un objet prêt à afficher.
// Une ligne incomplète lève une erreur : seul cet objet est alors ignoré.
function lireObjet(ligne, stock) {
  if (!ligne.nom) throw new Error("nom manquant");
  const prixMin = parsePriceToNumber(ligne.prix_min);
  if (prixMin <= 0) throw new Error("prix manquant");

  const forme = simplifier(ligne.forme) || "aucune";
  const mesures = FORMES_BOUTIQUE[forme];
  if (!mesures) throw new Error(`forme inconnue : « ${ligne.forme} »`);
  const tailles = mesures
    .filter((cle) => ligne[cle] || forme !== "aucune")
    .map((cle) => lireTaille(cle, ligne[cle]));

  // Au départ : la taille du milieu
  tailles.forEach((t) => (t.valeur = Math.round((t.min + t.max) / 2)));

  const parties = [];
  let epuise = false;
  const dejaPrises = new Set();
  [1, 2, 3, 4].forEach((n) => {
    const nom = ligne[`partie_${n}`];
    if (!nom) return;
    const demandees = (ligne[`couleurs_${n}`] || "")
      .split(",")
      .map(simplifier)
      .filter(Boolean);
    const couleurs = demandees.length
      ? demandees.map((c) => stock[c]).filter(Boolean)
      : Object.values(stock);
    if (!couleurs.length) {
      epuise = true;
      return;
    }
    // Couleur de départ : la première pas encore utilisée par une autre partie
    const choix = couleurs.find((c) => !dejaPrises.has(c.nom)) || couleurs[0];
    dejaPrises.add(choix.nom);
    parties.push({ numero: n, nom, couleurs, choix });
  });

  return {
    ...ligne,
    forme,
    motif: simplifier(ligne.motif) || "lisse",
    tailles,
    parties,
    prixMin,
    prixMax: Math.max(prixMin, parsePriceToNumber(ligne.prix_max)),
    statut: epuise ? "Rupture de stock" : ligne.statut,
    reglable: tailles.some((t) => t.max > t.min) || parties.length > 0,
  };
}

// Dimensions (mm) attendues par FORMES.boite, pour la valeur, le min ou le max
function dimensions(objet, champ = "valeur") {
  const v = Object.fromEntries(objet.tailles.map((t) => [t.cle, t[champ]]));
  return objet.forme === "ronde"
    ? { w: v.diametre, d: v.diametre, h: v.hauteur }
    : { w: v.largeur, d: v.profondeur, h: v.hauteur };
}

// Prix selon la taille, entre « Prix min » et « Prix max », arrondi à l'euro.
// Il suit la surface de l'objet : c'est ce qui consomme du filament.
function calculerPrix(objet) {
  const reglables = objet.tailles.filter((t) => t.max > t.min);
  if (!reglables.length || objet.prixMax === objet.prixMin)
    return objet.prixMin;
  let part;
  if (objet.forme === "aucune") {
    const parts = reglables.map((t) => (t.valeur - t.min) / (t.max - t.min));
    part = parts.reduce((a, b) => a + b, 0) / parts.length;
  } else {
    const surface = ({ w, d, h }) => 2 * (w + d) * h + 2 * w * d;
    const min = surface(dimensions(objet, "min"));
    const max = surface(dimensions(objet, "max"));
    part = (surface(dimensions(objet)) - min) / (max - min);
  }
  return Math.round(objet.prixMin + (objet.prixMax - objet.prixMin) * part);
}

// Texte du choix, pour le récapitulatif et la colonne « Variante » des commandes
function resumerChoix(objet) {
  const tailles = objet.tailles.map((t) => `${t.nom} ${t.valeur} mm`);
  const couleurs = objet.parties.map((p) => `${p.nom} : ${p.choix.nom}`);
  return [tailles.join(", "), couleurs.join(", ")].filter(Boolean).join(" | ");
}

/* ==========================================================================
   4. APERÇU 3D
   ========================================================================== */
// Une couleur par partie de la forme (corps, couvercle, anneau, socle).
// Une partie sans choix prend la couleur du corps.
function couleursForme(objet) {
  const corps = objet.parties[0]?.choix.hex || "#71717a";
  return [1, 2, 3, 4].map(
    (n) => objet.parties.find((p) => p.numero === n)?.choix.hex || corps,
  );
}

const aForme3D = (objet) =>
  objet.forme !== "aucune" && !objet.modele_3d && typeof FORMES !== "undefined";

// Adresse du modèle 3D : fichier .glb du Sheet, ou forme dessinée sur le moment
function source3D(objet, ouvert = false) {
  if (objet.modele_3d) return resolveAssetPath(objet.modele_3d.trim());
  if (!aForme3D(objet)) return "";
  const parties = FORMES.boite({
    ...dimensions(objet),
    rond: objet.forme === "ronde",
    motif: objet.motif,
    ouvert,
  });
  return URL.createObjectURL(FORMES.glb(parties, couleursForme(objet)).blob);
}

function libererSource(src) {
  if (src?.startsWith("blob:")) URL.revokeObjectURL(src);
}

// Applique les couleurs choisies au modèle déjà affiché
function peindre(viewer, objet) {
  const hex = couleursForme(objet);
  viewer.model?.materials.forEach((matiere, i) => {
    const couleur = objet.modele_3d
      ? objet.parties.find(
          (p) => simplifier(p.nom) === simplifier(matiere.name),
        )?.choix.hex
      : hex[i];
    if (couleur) matiere.pbrMetallicRoughness.setBaseColorFactor(couleur);
  });
}

function creerViewer(attributs) {
  const viewer = document.createElement("model-viewer");
  Object.entries({
    "interaction-prompt": "none",
    "tone-mapping": "commerce",
    "environment-image": "neutral",
    "shadow-intensity": "0.8",
    "shadow-softness": "0.9",
    exposure: "0.95",
    ...attributs,
  }).forEach(([nom, valeur]) => viewer.setAttribute(nom, valeur));
  return viewer;
}

// Charge un modèle et attend qu'il soit affiché (erreur après 10 secondes)
function charger3D(viewer, src) {
  return new Promise((ok, ko) => {
    const fini = (suite) => () => {
      clearTimeout(delai);
      viewer.removeEventListener("load", reussi);
      viewer.removeEventListener("error", rate);
      suite();
    };
    const reussi = fini(ok);
    const rate = fini(() => ko(new Error("aperçu 3D indisponible")));
    const delai = setTimeout(rate, 10000);
    viewer.addEventListener("load", reussi);
    viewer.addEventListener("error", rate);
    viewer.src = src;
  });
}

// Objets sans photo : le site fabrique l'image de la carte à partir de la 3D
async function fabriquerVignettes(demandes) {
  if (!demandes.length) return;
  const viewer = creerViewer({
    class: "vignette-3d",
    loading: "eager",
    "aria-hidden": "true",
    "camera-orbit": "30deg 72deg 115%",
  });
  document.body.appendChild(viewer);
  for (const { objet, img } of demandes) {
    // Onglet en arrière-plan : le navigateur ne dessine pas, on attend
    while (document.hidden) {
      await new Promise((ok) =>
        document.addEventListener("visibilitychange", ok, { once: true }),
      );
    }
    let src;
    try {
      src = source3D(objet);
      await charger3D(viewer, src);
      peindre(viewer, objet);
      await new Promise((ok) => setTimeout(ok, 120));
      const image = await viewer.toBlob({ mimeType: "image/webp" });
      objet.vignette = URL.createObjectURL(image);
      img.src = objet.vignette;
      img.hidden = false;
    } catch (erreur) {
      console.warn(`Boutique, image de « ${objet.nom} » :`, erreur.message);
    }
    libererSource(src);
  }
  viewer.remove();
}

/* ==========================================================================
   5. RENDU DU CATALOGUE, GALERIE MULTI-VUES / 3D & COMMANDE
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const shopGrid = document.getElementById("shopProductsGrid");
  const shopFilters = document.getElementById("shopCategoryFilters");
  const shopSearch = document.getElementById("shopSearchInput");
  const shopEmpty = document.getElementById("shopEmptyState");

  if (!shopGrid || !shopFilters) return;

  let allProducts = [];
  let activeCategory = "Tous";
  let searchQuery = "";
  let currentUnitPrice = 0;
  let currentMaxQty = 10;

  /* --- A. Visionneuse Multi-Photos + 3D GLB --- */
  const galleryModal = document.getElementById("modalProductGallery");
  const galleryTitle = document.getElementById("galleryTitle");
  const galleryMainImg = document.getElementById("galleryMainImg");
  const gallery3DContainer = document.getElementById("gallery3DContainer");
  const galleryThumbs = document.getElementById("galleryThumbs");
  const galleryPrevBtn = document.getElementById("galleryPrevBtn");
  const galleryNextBtn = document.getElementById("galleryNextBtn");
  const galleryCloseBtn = document.getElementById("galleryCloseBtn");
  const galleryStage = document.getElementById("galleryStage");

  let galleryItems = [];
  let galleryIndex = 0;
  let galleryProductName = "";

  function renderGallerySlide(index) {
    if (galleryItems.length === 0) return;
    galleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[galleryIndex];

    if (item.type === "3d") {
      galleryMainImg.hidden = true;
      gallery3DContainer.hidden = false;
      gallery3DContainer.innerHTML = `
        <model-viewer
          src="${echapper(item.src)}"
          alt="Modèle 3D interactif — ${echapper(galleryProductName)}"
          auto-rotate
          auto-rotate-delay="2500"
          rotation-per-second="10deg"
          camera-controls
          disable-pan
          disable-zoom
          interaction-prompt="none"
          tone-mapping="commerce"
          shadow-intensity="0.7"
          shadow-softness="0.8"
          environment-image="neutral"
          exposure="0.8"
        ></model-viewer>
      `;
    } else {
      gallery3DContainer.hidden = true;
      gallery3DContainer.innerHTML = "";
      galleryMainImg.src = item.src;
      galleryMainImg.alt = `${galleryProductName} — Vue ${galleryIndex + 1}`;
      galleryMainImg.hidden = false;
    }

    galleryThumbs.querySelectorAll(".gallery-thumb").forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === galleryIndex);
    });
  }

  function openProductGallery(product) {
    if (!galleryModal) return;
    const images = getProductImages(product.image);
    const model3D = source3D(product);

    galleryProductName = product.nom || "Aperçu";
    galleryItems = images.map((src) => ({ type: "image", src }));
    if (model3D) {
      galleryItems.push({ type: "3d", src: model3D });
    }
    if (galleryItems.length === 0) return;

    if (galleryTitle) galleryTitle.textContent = galleryProductName;

    const showNav = galleryItems.length > 1;
    if (galleryPrevBtn) galleryPrevBtn.hidden = !showNav;
    if (galleryNextBtn) galleryNextBtn.hidden = !showNav;
    if (galleryThumbs) {
      galleryThumbs.hidden = !showNav;
      galleryThumbs.innerHTML = "";
      galleryItems.forEach((item, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "gallery-thumb" + (item.type === "3d" ? " gallery-thumb--3d" : "");
        btn.setAttribute(
          "aria-label",
          item.type === "3d" ? "Afficher l'aperçu 3D" : `Photo ${idx + 1}`,
        );

        if (item.type === "3d") {
          btn.innerHTML = `<span>3D</span><span>360°</span>`;
        } else {
          btn.innerHTML = `<img src="${echapper(item.src)}" alt="" loading="lazy" />`;
        }

        btn.addEventListener("click", () => renderGallerySlide(idx));
        galleryThumbs.appendChild(btn);
      });
    }

    renderGallerySlide(0);
    // Mêmes règles que les autres fenêtres : focus, Échap et bouton Retour
    window.openModal("modalProductGallery");
  }

  const closeProductGallery = () => window.closeModal("modalProductGallery");

  galleryModal?.addEventListener("fenetre-fermee", () => {
    gallery3DContainer.innerHTML = "";
  });

  if (galleryPrevBtn)
    galleryPrevBtn.addEventListener("click", () =>
      renderGallerySlide(galleryIndex - 1),
    );
  if (galleryNextBtn)
    galleryNextBtn.addEventListener("click", () =>
      renderGallerySlide(galleryIndex + 1),
    );
  if (galleryCloseBtn)
    galleryCloseBtn.addEventListener("click", closeProductGallery);
  if (galleryModal) {
    galleryModal.addEventListener("click", (e) => {
      if (e.target === galleryModal) closeProductGallery();
    });
  }

  // Navigation clavier & swipe tactile dans la galerie
  document.addEventListener("keydown", (e) => {
    if (!galleryModal || !galleryModal.classList.contains("is-open")) return;
    if (e.key === "ArrowLeft") renderGallerySlide(galleryIndex - 1);
    if (e.key === "ArrowRight") renderGallerySlide(galleryIndex + 1);
  });

  if (galleryStage) {
    let touchStartX = 0;
    galleryStage.addEventListener(
      "touchstart",
      (e) => {
        if (galleryItems[galleryIndex]?.type === "3d") return;
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true },
    );
    galleryStage.addEventListener(
      "touchend",
      (e) => {
        if (galleryItems[galleryIndex]?.type === "3d") return;
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 45) {
          renderGallerySlide(diff > 0 ? galleryIndex - 1 : galleryIndex + 1);
        }
      },
      { passive: true },
    );
  }

  /* --- B. Calcul des totaux & Modale de commande --- */
  const qtyInput = document.getElementById("orderQty");
  const deliverySelect = document.getElementById("orderDelivery");
  const subtotalEl = document.getElementById("orderSubtotal");
  const shippingFeeEl = document.getElementById("orderShippingFee");
  const grandTotalEl = document.getElementById("orderGrandTotal");
  const priceInput = document.getElementById("orderProductPrice");

  function updateOrderTotals() {
    let qty = parseInt(qtyInput?.value || "1", 10) || 1;
    if (qty < 1) qty = 1;
    if (qty > currentMaxQty) {
      qty = currentMaxQty;
      if (qtyInput) qtyInput.value = String(currentMaxQty);
    }

    const selectedOpt = deliverySelect?.options[deliverySelect.selectedIndex];
    const shippingFee = selectedOpt
      ? parseFloat(selectedOpt.dataset.fee || "0")
      : 0;

    const subtotal = currentUnitPrice * qty;
    const total = subtotal + shippingFee;

    if (subtotalEl) subtotalEl.textContent = formatPrix(subtotal);
    if (shippingFeeEl) shippingFeeEl.textContent = formatPrix(shippingFee);
    if (grandTotalEl) grandTotalEl.textContent = formatPrix(total);

    if (priceInput) {
      priceInput.value = `${formatEuro(currentUnitPrice)} (Total : ${formatEuro(total)})`;
    }
  }

  // Quantité vide, négative ou à virgule : ramenée à un nombre entier valable
  function corrigerQuantite() {
    const qty = parseInt(qtyInput.value, 10) || 1;
    qtyInput.value = String(Math.min(Math.max(qty, 1), currentMaxQty));
    updateOrderTotals();
  }

  // Par la poste, pas de paiement à la livraison : seulement avant l'envoi
  const paymentSelect = document.getElementById("orderPayment");
  function adapterPaiement() {
    const parLaPoste = deliverySelect.value.startsWith("Envoi postal");
    const [aLaLivraison, enLigne] = paymentSelect.options;
    aLaLivraison.disabled = parLaPoste;
    if (parLaPoste) enLigne.selected = true;
  }

  if (qtyInput) {
    qtyInput.addEventListener("input", updateOrderTotals);
    qtyInput.addEventListener("change", corrigerQuantite);
  }
  if (deliverySelect)
    deliverySelect.addEventListener("change", () => {
      adapterPaiement();
      updateOrderTotals();
    });

  function renderShopCategories(products) {
    const categories = [
      "Tous",
      ...new Set(products.map((p) => p.categorie).filter(Boolean)),
    ];
    shopFilters.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "shop-filter-pill" + (cat === activeCategory ? " is-active" : "");
      btn.textContent = cat;
      btn.setAttribute("aria-pressed", String(cat === activeCategory));
      btn.addEventListener("click", () => {
        activeCategory = cat;
        shopFilters
          .querySelectorAll(".shop-filter-pill")
          .forEach((b) => {
            b.classList.toggle("is-active", b === btn);
            b.setAttribute("aria-pressed", String(b === btn));
          });
        renderShopProducts();
      });
      shopFilters.appendChild(btn);
    });
  }

  /* --- C. Fenêtre « Personnaliser » : tailles, couleurs, aperçu 3D --- */
  const choix = {
    titre: document.getElementById("choixTitre"),
    prix: document.getElementById("choixPrix"),
    texte: document.getElementById("choixTexte"),
    vue: document.getElementById("choixVue"),
    mesures: document.getElementById("choixMesures"),
    ouvrir: document.getElementById("choixOuvrir"),
    tailles: document.getElementById("choixTailles"),
    couleurs: document.getElementById("choixCouleurs"),
    note: document.getElementById("choixNote"),
    valider: document.getElementById("choixValider"),
  };
  let objetChoisi = null;
  let viewerChoix = null;
  let sourceChoix = "";
  let ouvert = false;
  let dessinEnCours = false;
  let dessinAttendu = false;

  // Redessine la forme. Pendant un dessin, les autres demandes attendent :
  // seul le dernier réglage est dessiné, donc le curseur reste fluide.
  async function dessiner() {
    if (dessinEnCours) {
      dessinAttendu = true;
      return;
    }
    dessinEnCours = true;
    do {
      dessinAttendu = false;
      const objet = objetChoisi;
      const viewer = viewerChoix;
      if (!viewer) break;
      const src = source3D(objet, ouvert);
      try {
        await charger3D(viewer, src);
        if (viewer === viewerChoix) {
          libererSource(sourceChoix);
          sourceChoix = src;
          peindre(viewer, objet);
        } else {
          libererSource(src);
        }
      } catch {
        libererSource(src);
        if (viewer === viewerChoix) montrerPhoto(objet);
      }
    } while (dessinAttendu);
    dessinEnCours = false;
  }

  // Sans 3D (ou si elle échoue) : la photo, et la commande reste possible
  function montrerPhoto(objet) {
    viewerChoix = null;
    choix.ouvrir.hidden = true;
    const photo = getProductImages(objet.image)[0] || objet.vignette;
    choix.vue.innerHTML = photo
      ? `<img src="${echapper(photo)}" alt="${echapper(objet.nom)}" />`
      : `<p>Aperçu 3D indisponible. Vous pouvez quand même commander.</p>`;
  }

  function cadrer() {
    if (!viewerChoix || !aForme3D(objetChoisi)) return;
    const { w, d, h } = dimensions(objetChoisi);
    const hauteur = (h + (ouvert ? 45 : 0)) / 1000;
    // Recule assez pour voir l'objet entier, en hauteur comme en largeur
    const largeur =
      (objetChoisi.forme === "ronde" ? w : Math.hypot(w, d) * 0.95) / 1000;
    const { clientWidth, clientHeight } = choix.vue;
    const format = clientHeight ? clientWidth / clientHeight : 1;
    const demiVue = Math.tan(Math.PI / 12); // moitié du champ de vision (30°)
    const vuHaut = hauteur * 0.48 + largeur * 0.16;
    const distance =
      (1.16 *
        Math.max(
          vuHaut,
          (largeur * 0.5) / Math.min(Math.max(format, 1), 1.6),
        )) /
        demiVue +
      largeur * 0.5;
    const angle = viewerChoix.loaded
      ? `${viewerChoix.getCameraOrbit().theta}rad`
      : "30deg";
    // Vise un peu plus bas que le milieu : les boutons restent sous l'objet
    viewerChoix.cameraTarget = `0m ${hauteur * 0.46}m 0m`;
    viewerChoix.minCameraOrbit = `auto 20deg ${distance * 0.6}m`;
    viewerChoix.maxCameraOrbit = `auto 95deg ${distance * 1.5}m`;
    viewerChoix.cameraOrbit = `${angle} 72deg ${distance}m`;
  }

  function actualiserChoix() {
    const objet = objetChoisi;
    choix.prix.textContent = formatPrix(calculerPrix(objet));
    const valeurs = objet.tailles.map((t) => t.valeur).join(" × ");
    choix.mesures.textContent = valeurs
      ? `${objet.forme === "ronde" ? "Ø " : ""}${valeurs} mm`
      : "";
  }

  function creerReglageTaille(taille) {
    const bloc = document.createElement("div");
    bloc.className = "choix-taille";
    const id = `choix-${taille.cle}`;
    if (taille.min === taille.max) {
      bloc.innerHTML = `<span>${taille.nom}</span><span class="choix-taille__fixe">${taille.valeur} mm</span>`;
      return bloc;
    }
    const bornes = `min="${taille.min}" max="${taille.max}" value="${taille.valeur}"`;
    bloc.innerHTML = `
      <label for="${id}">${taille.nom}</label>
      <input type="range" id="${id}" ${bornes} />
      <span class="choix-taille__nombre">
        <input type="number" inputmode="numeric" ${bornes} aria-label="${taille.nom} en millimètres" /> mm
      </span>`;
    const [curseur, nombre] = bloc.querySelectorAll("input");
    const regler = (valeur) => {
      taille.valeur = Math.min(
        taille.max,
        Math.max(taille.min, Math.round(Number(valeur)) || taille.min),
      );
      actualiserChoix();
      if (aForme3D(objetChoisi)) {
        cadrer();
        dessiner();
      }
    };
    curseur.addEventListener("input", () => {
      regler(curseur.value);
      nombre.value = taille.valeur;
    });
    nombre.addEventListener("change", () => {
      regler(nombre.value);
      nombre.value = curseur.value = taille.valeur;
    });
    return bloc;
  }

  function creerReglageCouleur(partie) {
    const bloc = document.createElement("div");
    bloc.className = "choix-couleur";
    bloc.setAttribute("role", "group");
    bloc.setAttribute("aria-label", `Couleur : ${partie.nom}`);
    bloc.innerHTML = `<p>${echapper(partie.nom)} <span>${echapper(partie.choix.nom)}</span></p><div class="choix-pastilles"></div>`;
    const pastilles = bloc.querySelector(".choix-pastilles");
    partie.couleurs.forEach((couleur) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choix-pastille";
      btn.style.setProperty("--pastille", couleur.hex);
      btn.title = couleur.nom;
      btn.setAttribute("aria-label", couleur.nom);
      btn.setAttribute("aria-pressed", String(couleur === partie.choix));
      btn.addEventListener("click", () => {
        partie.choix = couleur;
        bloc.querySelector("p span").textContent = couleur.nom;
        pastilles
          .querySelectorAll("button")
          .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        if (viewerChoix) peindre(viewerChoix, objetChoisi);
      });
      pastilles.appendChild(btn);
    });
    return bloc;
  }

  function ouvrirChoix(objet) {
    objetChoisi = objet;
    ouvert = false;
    choix.titre.textContent = objet.nom;
    choix.texte.textContent = objet.description || "";
    choix.texte.hidden = !objet.description;
    choix.tailles.replaceChildren(...objet.tailles.map(creerReglageTaille));
    choix.tailles.hidden = !objet.tailles.length;
    choix.couleurs.replaceChildren(...objet.parties.map(creerReglageCouleur));
    choix.couleurs.hidden = !objet.parties.length;
    choix.ouvrir.textContent = "Ouvrir le couvercle";
    choix.ouvrir.hidden = !aForme3D(objet);
    actualiserChoix();

    if (
      (aForme3D(objet) || objet.modele_3d) &&
      window.customElements?.get("model-viewer")
    ) {
      viewerChoix = creerViewer({
        alt: `Aperçu 3D : ${objet.nom}`,
        "camera-controls": "",
        "disable-pan": "",
        "touch-action": "pan-y",
        "camera-orbit": "30deg 72deg 110%",
        "field-of-view": "30deg",
      });
      choix.vue.replaceChildren(viewerChoix);
      cadrer();
      dessiner();
    } else {
      montrerPhoto(objet);
    }
    window.openModal("modalChoix");
  }

  if (choix.ouvrir) {
    choix.ouvrir.addEventListener("click", () => {
      ouvert = !ouvert;
      choix.ouvrir.textContent = ouvert
        ? "Fermer le couvercle"
        : "Ouvrir le couvercle";
      cadrer();
      dessiner();
    });
    choix.valider.addEventListener("click", () => {
      preparerCommande(objetChoisi);
      swapTopOverlay("modalOrder");
    });
    document
      .getElementById("orderEditChoice")
      .addEventListener("click", () => swapTopOverlay("modalChoix"));
  }

  /* --- D. Fenêtre de commande --- */
  function commander(objet) {
    if (objet.reglable) {
      ouvrirChoix(objet);
    } else {
      preparerCommande(objet);
      window.openModal("modalOrder");
    }
  }

  function preparerCommande(product) {
    const summaryEl = document.getElementById("orderProductSummary");
    const nameInput = document.getElementById("orderProductName");
    const stripeInput = document.getElementById("orderStripeUrl");
    const optionHiddenInput = document.getElementById("orderOption");
    const maxQtyHint = document.getElementById("orderMaxQtyHint");
    const successBox = document.getElementById("orderSuccessBox");

    currentUnitPrice = calculerPrix(product);
    const parsedMax = parseInt(product.quantite_max, 10);
    currentMaxQty = !Number.isNaN(parsedMax) && parsedMax > 0 ? parsedMax : 10;

    // Nouvelle commande : le formulaire remplace la confirmation précédente
    if (successBox) {
      successBox.hidden = true;
      successBox.parentElement.classList.remove("is-sent");
    }
    if (qtyInput) {
      qtyInput.value = "1";
      qtyInput.max = String(currentMaxQty);
    }
    if (maxQtyHint) {
      maxQtyHint.innerHTML = `Maximum ${currentMaxQty} par commande directe. Pour une plus grande quantité, <a href="../index.html#sur-mesure">demandez un devis</a>.`;
    }
    if (summaryEl) {
      summaryEl.textContent = `${product.nom} • ${formatPrix(currentUnitPrice)}`;
    }
    if (nameInput) nameInput.value = product.nom;
    if (stripeInput) stripeInput.value = product.lien_paiement || "";

    const resume = resumerChoix(product);
    if (optionHiddenInput) optionHiddenInput.value = resume || "Modèle unique";
    const recap = document.getElementById("orderChoiceBox");
    if (recap) {
      recap.hidden = !resume;
      document.getElementById("orderChoiceText").innerHTML = resume
        .split(" | ")
        .map(echapper)
        .join("<br />");
      document.getElementById("orderEditChoice").hidden = !product.reglable;
    }

    updateOrderTotals();
  }

  function renderShopProducts() {
    const filtered = allProducts.filter((p) => {
      const matchCat =
        activeCategory === "Tous" || p.categorie === activeCategory;
      const haystack = `${p.nom} ${p.categorie} ${p.description}`.toLowerCase();
      const matchSearch = haystack.includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });

    shopGrid.innerHTML = "";
    const sansPhoto = [];

    if (shopEmpty) {
      if (allProducts.length === 0) {
        shopEmpty.textContent =
          "Le catalogue est en cours de préparation. Revenez très vite, ou contactez-moi pour une création sur mesure.";
        shopEmpty.hidden = false;
      } else if (filtered.length === 0) {
        shopEmpty.textContent =
          "Aucun article ne correspond à votre recherche pour le moment.";
        shopEmpty.hidden = false;
      } else {
        shopEmpty.hidden = true;
      }
    }

    filtered.forEach((product) => {
      const badge = getStockBadgeConfig(product.statut);
      const images = getProductImages(product.image);
      const mainImg = images[0] || product.vignette || "";
      const has3D = Boolean(product.modele_3d) || aForme3D(product);
      const nom = echapper(product.nom);
      const prixVariable = product.prixMax > product.prixMin;

      let mediaBadgesHtml = "";
      if (images.length > 1 || has3D) {
        mediaBadgesHtml = `<div class="product-media-badges">`;
        if (images.length > 1) {
          mediaBadgesHtml += `<span class="product-media-pill">${images.length} photos</span>`;
        }
        if (has3D) {
          mediaBadgesHtml += `<span class="product-media-pill product-media-pill--3d">3D</span>`;
        }
        mediaBadgesHtml += `</div>`;
      }

      const card = document.createElement("article");
      card.className = "product-card";

      card.innerHTML = `
        <div class="product-card__media" role="button" tabindex="0" aria-label="Voir les photos et aperçus de ${nom}">
          <span class="product-badge ${badge.className}">${echapper(badge.label)}</span>
          ${mediaBadgesHtml}
          <img ${mainImg ? `src="${echapper(mainImg)}"` : "hidden"} alt="${nom} — Tadano Craft" width="800" height="800" loading="lazy" class="product-card__img" />
        </div>
        <div class="product-card__body">
          <div class="product-card__top">
            <span class="product-card__cat">${echapper(product.categorie || "Création")}</span>
            <span class="product-card__price">${prixVariable ? "<small>dès</small> " : ""}${formatPrix(product.prixMin)}</span>
          </div>
          <h2 class="product-card__title">${nom}</h2>
          <p class="product-card__desc">${echapper(product.description)}</p>
          <div class="product-card__meta">
            <span>Délai : ${echapper(product.delai || "3 à 5 jours")}</span>
            <span>Livraison Charleroi / Envoi</span>
          </div>
          <button type="button" class="btn-primary product-card__btn" ${badge.disabled ? "disabled" : ""}>
            ${badge.disabled ? "Indisponible" : product.reglable ? "Personnaliser" : "Commander"}
          </button>
        </div>
      `;

      const mediaEl = card.querySelector(".product-card__media");
      if (mediaEl) {
        // Clic sur l'image : photos s'il y en a, sinon l'aperçu 3D réglable
        const voir = () => {
          if (images.length || !product.reglable) openProductGallery(product);
          else if (!badge.disabled) ouvrirChoix(product);
        };
        mediaEl.addEventListener("click", voir);
      }

      const orderBtn = card.querySelector(".product-card__btn");
      if (orderBtn && !badge.disabled) {
        orderBtn.addEventListener("click", () => commander(product));
      }

      shopGrid.appendChild(card);
      if (!mainImg && has3D) {
        sansPhoto.push({
          objet: product,
          img: card.querySelector(".product-card__img"),
        });
      }
    });

    window.customElements
      ?.whenDefined("model-viewer")
      .then(() => fabriquerVignettes(sansPhoto));
  }

  if (shopSearch) {
    shopSearch.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      renderShopProducts();
    });
  }

  // Chargement du catalogue et des couleurs depuis le Google Sheet
  async function lireOnglet(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google Sheet : erreur ${res.status}`);
    return parseCSV(await res.text());
  }

  async function chargerBoutique() {
    if (shopEmpty) {
      shopEmpty.textContent = "Chargement des créations...";
      shopEmpty.hidden = false;
    }
    const [lignes, stock] = await Promise.all([
      lireOnglet(CONFIG_BOUTIQUE.urlCatalogueCSV),
      lireOnglet(CONFIG_BOUTIQUE.urlCouleursCSV)
        .then(lireCouleurs)
        .catch(couleursDeSecours),
    ]);
    return lignes.flatMap((ligne) => {
      const statut = simplifier(ligne.statut);
      if (statut === "masque" || (statut === "test" && !EN_LOCAL)) return [];
      try {
        return [lireObjet(ligne, stock)];
      } catch (erreur) {
        console.warn(`Boutique, « ${ligne.nom} » ignoré :`, erreur.message);
        return [];
      }
    });
  }

  (CONFIG_BOUTIQUE.ouverte || EN_LOCAL
    ? chargerBoutique()
    : Promise.resolve([])
  )
    .catch((erreur) => {
      console.warn("Boutique :", erreur.message);
      return [];
    })
    .then((objets) => {
      allProducts = objets;
      renderShopCategories(allProducts);
      renderShopProducts();
    });

  // Validation interactive & envoi de la commande
  const orderForm = document.getElementById("orderForm");
  if (orderForm) {
    const nameInput = document.getElementById("orderName");
    const emailInput = document.getElementById("orderEmail");
    const phoneInput = document.getElementById("orderPhone");
    const addressInput = document.getElementById("orderAddress");
    const cgvCheckbox = document.getElementById("orderCgv");

    function validateCgvCheckbox() {
      if (!cgvCheckbox) return true;
      const group = cgvCheckbox.closest(".form-group");
      const label = cgvCheckbox.closest(".form-checkbox");
      let errEl = group?.querySelector(".form-error");

      if (!cgvCheckbox.checked) {
        label?.classList.add("is-invalid");
        if (group && !errEl) {
          errEl = document.createElement("p");
          errEl.className = "form-error";
          group.appendChild(errEl);
        }
        if (errEl) {
          errEl.textContent =
            "Veuillez accepter les Conditions Générales de Vente pour commander.";
        }
        return false;
      }

      label?.classList.remove("is-invalid");
      if (errEl) errEl.remove();
      return true;
    }

    if (nameInput)
      nameInput.addEventListener("blur", () =>
        window.TadanoValidator.validateName(nameInput),
      );
    if (emailInput)
      emailInput.addEventListener("blur", () =>
        window.TadanoValidator.validateEmail(emailInput),
      );
    if (phoneInput)
      phoneInput.addEventListener("blur", () =>
        window.TadanoValidator.validatePhone(phoneInput, true),
      );
    if (addressInput)
      addressInput.addEventListener("blur", () =>
        window.TadanoValidator.validateText(addressInput, 8),
      );
    if (cgvCheckbox)
      cgvCheckbox.addEventListener("change", validateCgvCheckbox);

    let envoiEnCours = false;

    orderForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (envoiEnCours) return;

      const okName = window.TadanoValidator.validateName(nameInput);
      const okEmail = window.TadanoValidator.validateEmail(emailInput);
      const okPhone = window.TadanoValidator.validatePhone(phoneInput, true);
      const okAddr = window.TadanoValidator.validateText(addressInput, 8);
      const okCgv = validateCgvCheckbox();

      if (!okName || !okEmail || !okPhone || !okAddr || !okCgv) {
        window.montrerPremiereErreur(this);
        return;
      }

      corrigerQuantite();
      window.afficherErreurEnvoi(this, false);

      const submitBtn = document.getElementById("orderSubmitBtn");
      const successBox = document.getElementById("orderSuccessBox");
      const successDetail = document.getElementById("orderSuccessDetail");
      const onlinePayLink = document.getElementById("orderOnlinePayLink");
      const originalText = "Commander avec obligation de paiement";

      const isBot = window.TadanoSpamGuard?.isBot(this) || false;
      const formData = new FormData(this);
      window.TadanoSpamGuard?.clean(formData);
      const paymentMode = formData.get("paiement") || "";
      const stripeUrl = formData.get("stripe_url") || "";
      const orderRef = window.createOrderReference
        ? window.createOrderReference()
        : "TC-" + Date.now().toString().slice(-8);

      const phoneVal = (phoneInput?.value || "").trim();
      const addrVal = (addressInput?.value || "").trim();
      formData.set("coordonnees", `Tél : ${phoneVal} | Adresse : ${addrVal}`);
      formData.append("reference", orderRef);

      const scriptUrl = window.STUDIO_CONFIG
        ? window.STUDIO_CONFIG.urlGoogleScript
        : "";

      // Formulaire bloqué pendant l'envoi : aucune commande en double
      const bloquerEnvoi = (bloque) => {
        envoiEnCours = bloque;
        submitBtn.disabled = bloque;
        orderForm.inert = bloque;
      };
      bloquerEnvoi(true);
      submitBtn.textContent = "Envoi en cours...";

      // Robot détecté : on simule le succès sans rien envoyer au script
      // Boutique pas encore ouverte : essai, rien n'est envoyé non plus
      const request =
        isBot || MODE_ESSAI
          ? Promise.resolve()
          : fetch(scriptUrl, {
              method: "POST",
              body: new URLSearchParams(formData),
              mode: "no-cors",
            });

      request.then(
        () => {
          bloquerEnvoi(false);
          submitBtn.textContent = originalText;

          const isOnline = paymentMode.toLowerCase().includes("en ligne");
          const payUrl = stripeUrl || CONFIG_BOUTIQUE.lienPayPal;
          document.getElementById("orderSuccessRef").textContent = orderRef;
          document.getElementById("orderSuccessRecap").textContent =
            `${formData.get("produit")} × ${formData.get("quantite")}`;
          successDetail.textContent = MODE_ESSAI
            ? `ESSAI, rien n'a été envoyé. ${formData.get("option")}, ${formData.get("prix")}.`
            : "Je relis votre commande et je vous la confirme par e-mail avant de lancer la fabrication. " +
              (isOnline
                ? payUrl
                  ? "Vous pouvez déjà la régler en ligne, en indiquant votre référence."
                  : "Vous y trouverez aussi de quoi la régler avant l'envoi."
                : "Vous réglerez à la livraison.");
          onlinePayLink.hidden = MODE_ESSAI || !isOnline || !payUrl;
          if (!onlinePayLink.hidden) onlinePayLink.href = payUrl;

          // La confirmation prend la place du formulaire, en haut de la fenêtre
          successBox.hidden = false;
          successBox.parentElement.classList.add("is-sent");
          successBox.closest(".modal-dialog").scrollTop = 0;
          successBox.focus({ preventScroll: true });
        },
        () => {
          // Envoi impossible (réseau) : le client peut réessayer
          bloquerEnvoi(false);
          submitBtn.textContent = originalText;
          window.afficherErreurEnvoi(orderForm, true);
          setTimeout(() => submitBtn.focus({ preventScroll: true }), 0);
        },
      );
    });
  }
});
