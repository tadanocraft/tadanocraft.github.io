"use strict";

/* ==========================================================================
   1. CONFIGURATION DE LA BOUTIQUE & DICTIONNAIRE DES COULEURS
   ========================================================================== */
const CONFIG_BOUTIQUE = {
  // 1. Lien CSV de ton onglet "Catalogue" Google Sheets
  urlCatalogueCSV:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQaI5xvn9E2pQv5DQuSNDE5_Vl8qYgC4sRibfZBnYl2EeZcFqpHk1EzCLqJiyVUFWqMo0phfj385xcF/pub?gid=1095109792&single=true&output=csv",

  // 2. Ton lien PayPal Business (ou lien de paiement par défaut)
  lienPayPal: "https://paypal.me/tadanocraft",

  // 3. Ton IBAN professionnel
  iban: "BE00 0000 0000 0000",
};

// Couleurs de filaments disponibles (en minuscules, sans accents)
const COULEURS_FILAMENTS = {
  bordeaux: "#7f2b3f",
  "rouge bordeaux": "#7f2b3f",
  noir: "#18181b",
  "noir mat": "#1f1f23",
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
  transparent:
    "linear-gradient(135deg, rgba(255,255,255,0.65), rgba(255,255,255,0.12))",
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

function getSwatchColor(label) {
  const clean = String(label || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  if (COULEURS_FILAMENTS[clean]) return COULEURS_FILAMENTS[clean];

  if (clean.includes("&") || clean.includes("/")) {
    const parts = clean.split(/[&/]/).map((p) => p.trim());
    const c1 = COULEURS_FILAMENTS[parts[0]];
    const c2 = COULEURS_FILAMENTS[parts[1]];
    if (c1 && c2) {
      return `linear-gradient(135deg, ${c1} 50%, ${c2} 50%)`;
    }
  }

  for (const key of Object.keys(COULEURS_FILAMENTS)) {
    if (clean.includes(key)) return COULEURS_FILAMENTS[key];
  }
  return null;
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
  // Alias tolérés pour les titres de colonnes du Google Sheets
  const HEADER_ALIASES = { modeles_3d: "modele_3d" };
  const headers = rows[0].map((h) => {
    const key = h
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "_");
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
   3. RENDU DU CATALOGUE, GALERIE MULTI-VUES / 3D & COMMANDE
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
  let ignoreGalleryPopState = false;

  function renderGallerySlide(index) {
    if (galleryItems.length === 0) return;
    galleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[galleryIndex];

    if (item.type === "3d") {
      galleryMainImg.hidden = true;
      gallery3DContainer.hidden = false;
      gallery3DContainer.innerHTML = `
        <model-viewer
          src="${item.src}"
          alt="Modèle 3D interactif — ${galleryProductName}"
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
    const model3D = product.modele_3d
      ? resolveAssetPath(product.modele_3d.trim())
      : "";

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
          btn.innerHTML = `<img src="${item.src}" alt="" loading="lazy" />`;
        }

        btn.addEventListener("click", () => renderGallerySlide(idx));
        galleryThumbs.appendChild(btn);
      });
    }

    renderGallerySlide(0);
    galleryModal.classList.add("is-open");
    galleryModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (window.history && window.history.pushState) {
      window.history.pushState({ tadanoGallery: true }, "");
    }
  }

  function closeProductGallery(fromPopState = false) {
    if (!galleryModal || !galleryModal.classList.contains("is-open")) return;
    galleryModal.classList.remove("is-open");
    galleryModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (gallery3DContainer) gallery3DContainer.innerHTML = "";

    if (
      !fromPopState &&
      window.history.state &&
      window.history.state.tadanoGallery === true
    ) {
      ignoreGalleryPopState = true;
      window.history.back();
    }
  }

  window.addEventListener("popstate", () => {
    if (ignoreGalleryPopState) {
      ignoreGalleryPopState = false;
      return;
    }
    if (galleryModal && galleryModal.classList.contains("is-open")) {
      closeProductGallery(true);
    }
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
    galleryCloseBtn.addEventListener("click", () => closeProductGallery(false));
  if (galleryModal) {
    galleryModal.addEventListener("click", (e) => {
      if (e.target === galleryModal) closeProductGallery(false);
    });
  }

  // Navigation clavier & swipe tactile dans la galerie
  document.addEventListener("keydown", (e) => {
    if (!galleryModal || !galleryModal.classList.contains("is-open")) return;
    if (e.key === "Escape") closeProductGallery(false);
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

    if (subtotalEl) subtotalEl.textContent = formatEuro(subtotal);
    if (shippingFeeEl) shippingFeeEl.textContent = formatEuro(shippingFee);
    if (grandTotalEl) grandTotalEl.textContent = formatEuro(total);

    if (priceInput) {
      priceInput.value = `${formatEuro(currentUnitPrice)} (Total : ${formatEuro(total)})`;
    }
  }

  if (qtyInput) qtyInput.addEventListener("input", updateOrderTotals);
  if (deliverySelect)
    deliverySelect.addEventListener("change", updateOrderTotals);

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
      btn.addEventListener("click", () => {
        activeCategory = cat;
        shopFilters
          .querySelectorAll(".shop-filter-pill")
          .forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderShopProducts();
      });
      shopFilters.appendChild(btn);
    });
  }

  function openOrderForProduct(product) {
    const summaryEl = document.getElementById("orderProductSummary");
    const nameInput = document.getElementById("orderProductName");
    const stripeInput = document.getElementById("orderStripeUrl");
    const optionHiddenInput = document.getElementById("orderOption");
    const swatchContainer = document.getElementById("orderSwatchGrid");
    const fixedOptionEl = document.getElementById("orderFixedOption");
    const maxQtyHint = document.getElementById("orderMaxQtyHint");
    const successBox = document.getElementById("orderSuccessBox");

    currentUnitPrice = parsePriceToNumber(product.prix);
    const parsedMax = parseInt(product.quantite_max, 10);
    currentMaxQty = !Number.isNaN(parsedMax) && parsedMax > 0 ? parsedMax : 10;

    if (successBox) successBox.hidden = true;
    if (qtyInput) {
      qtyInput.value = "1";
      qtyInput.max = String(currentMaxQty);
    }
    if (maxQtyHint) {
      maxQtyHint.innerHTML = `Maximum ${currentMaxQty} par commande directe. Pour une plus grande quantité, <a href="../index.html#sur-mesure">demandez un devis</a>.`;
    }
    if (summaryEl) {
      summaryEl.textContent = `${product.nom} • ${product.prix} (${product.statut || "Impression sur commande"})`;
    }
    if (nameInput) nameInput.value = product.nom;
    if (stripeInput) stripeInput.value = product.lien_paiement || "";

    if (swatchContainer && optionHiddenInput && fixedOptionEl) {
      const opts = (product.options || "")
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean);

      swatchContainer.innerHTML = "";

      if (opts.length === 0) {
        optionHiddenInput.value = "Couleur d'origine (fixe)";
        swatchContainer.hidden = true;
        fixedOptionEl.hidden = false;
      } else {
        swatchContainer.hidden = false;
        fixedOptionEl.hidden = true;

        opts.forEach((opt, index) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "swatch-btn" + (index === 0 ? " is-selected" : "");

          const colorValue = getSwatchColor(opt);
          if (colorValue) {
            const dot = document.createElement("span");
            dot.className = "swatch-dot";
            dot.style.background = colorValue;
            btn.appendChild(dot);
          }

          const labelSpan = document.createElement("span");
          labelSpan.textContent = opt;
          btn.appendChild(labelSpan);

          btn.addEventListener("click", () => {
            swatchContainer
              .querySelectorAll(".swatch-btn")
              .forEach((b) => b.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            optionHiddenInput.value = opt;
          });

          swatchContainer.appendChild(btn);
        });

        optionHiddenInput.value = opts[0];
      }
    }

    updateOrderTotals();
    window.openModal("modalOrder");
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

    if (shopEmpty) {
      if (allProducts.length === 0) {
        shopEmpty.textContent =
          "Le catalogue est en cours de préparation. Revenez très vite ou contactez le studio pour une création sur mesure.";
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
      const mainImg = images[0] || "";
      const has3D = Boolean(product.modele_3d && product.modele_3d.trim());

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
        <div class="product-card__media" role="button" tabindex="0" aria-label="Voir les photos et aperçus de ${product.nom}">
          <span class="product-badge ${badge.className}">${badge.label}</span>
          ${mediaBadgesHtml}
          <img src="${mainImg}" alt="${product.nom} — Tadano Craft" width="800" height="800" loading="lazy" class="product-card__img" />
        </div>
        <div class="product-card__body">
          <div class="product-card__top">
            <span class="product-card__cat">${product.categorie || "Création"}</span>
            <span class="product-card__price">${product.prix}</span>
          </div>
          <h2 class="product-card__title">${product.nom}</h2>
          <p class="product-card__desc">${product.description || ""}</p>
          <div class="product-card__meta">
            <span>Délai : ${product.delai || "3 à 5 jours"}</span>
            <span>Livraison Charleroi / Envoi</span>
          </div>
          <button type="button" class="btn-primary product-card__btn" ${badge.disabled ? "disabled" : ""}>
            ${badge.disabled ? "Indisponible" : "Commander"}
          </button>
        </div>
      `;

      const mediaEl = card.querySelector(".product-card__media");
      if (mediaEl) {
        mediaEl.addEventListener("click", () => openProductGallery(product));
      }

      const orderBtn = card.querySelector(".product-card__btn");
      if (orderBtn && !badge.disabled) {
        orderBtn.addEventListener("click", () => openOrderForProduct(product));
      }

      shopGrid.appendChild(card);
    });
  }

  if (shopSearch) {
    shopSearch.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      renderShopProducts();
    });
  }

  // Chargement du catalogue Google Sheets
  if (CONFIG_BOUTIQUE.urlCatalogueCSV) {
    if (shopEmpty) {
      shopEmpty.textContent = "Chargement des créations...";
      shopEmpty.hidden = false;
    }

    fetch(CONFIG_BOUTIQUE.urlCatalogueCSV)
      .then((res) => {
        if (!res.ok) throw new Error("Erreur chargement Google Sheets");
        return res.text();
      })
      .then((csvText) => {
        allProducts = parseCSV(csvText);
        renderShopCategories(allProducts);
        renderShopProducts();
      })
      .catch(() => {
        allProducts = [];
        renderShopCategories(allProducts);
        renderShopProducts();
      });
  } else {
    allProducts = [];
    renderShopCategories(allProducts);
    renderShopProducts();
  }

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

    orderForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const okName = window.TadanoValidator.validateName(nameInput);
      const okEmail = window.TadanoValidator.validateEmail(emailInput);
      const okPhone = window.TadanoValidator.validatePhone(phoneInput, true);
      const okAddr = window.TadanoValidator.validateText(addressInput, 8);
      const okCgv = validateCgvCheckbox();

      if (!okName || !okEmail || !okPhone || !okAddr || !okCgv) return;

      updateOrderTotals();

      const submitBtn = document.getElementById("orderSubmitBtn");
      const successBox = document.getElementById("orderSuccessBox");
      const successDetail = document.getElementById("orderSuccessDetail");
      const onlinePayLink = document.getElementById("orderOnlinePayLink");
      const originalText = submitBtn.textContent;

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

      submitBtn.textContent = "Validation en cours...";
      submitBtn.disabled = true;

      // Robot détecté : on simule le succès sans rien envoyer au script
      const request = isBot
        ? Promise.resolve()
        : fetch(scriptUrl, {
            method: "POST",
            body: new URLSearchParams(formData),
            mode: "no-cors",
          });

      request
        .then(() => {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;

          if (successBox && successDetail) {
            successBox.hidden = false;
            const isOnline = paymentMode.toLowerCase().includes("en ligne");

            if (isOnline) {
              const targetPayUrl = stripeUrl || CONFIG_BOUTIQUE.lienPayPal;
              successDetail.textContent = `Référence ${orderRef}. La fabrication démarrera dès réception de votre règlement en ligne.`;
              if (onlinePayLink && targetPayUrl) {
                onlinePayLink.href = targetPayUrl;
                onlinePayLink.hidden = false;
              }
            } else {
              successDetail.textContent = `Référence ${orderRef}. Nous lançons la fabrication ! Vous réglerez lors de la livraison (espèces, carte NFC, PayPal ou Lydia).`;
              if (onlinePayLink) onlinePayLink.hidden = true;
            }
          }
        })
        .catch(() => {
          submitBtn.textContent = "Erreur. Réessayez.";
          submitBtn.disabled = false;
          setTimeout(() => {
            submitBtn.textContent = originalText;
          }, 3000);
        });
    });
  }
});
