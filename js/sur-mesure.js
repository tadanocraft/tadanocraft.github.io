"use strict";

/* ==========================================================================
   MODÈLES SEMI-SUR-MESURE : CATALOGUE & CONFIGURATEUR 3D
   Ajouter un modèle = ajouter une entrée dans CATALOGUE_SUR_MESURE.
   (Plus tard : catalogue et couleurs lus depuis le Google Sheet.)
   ========================================================================== */

// Couleurs de filament proposées (mêmes teintes que COULEURS_FILAMENTS de la boutique)
const COULEURS_SUR_MESURE = {
  noir: { label: "Noir", hex: "#18181b" },
  blanc: { label: "Blanc", hex: "#f4f4f5" },
  bordeaux: { label: "Bordeaux", hex: "#7f2b3f" },
  "gris anthracite": { label: "Gris anthracite", hex: "#3f3f46" },
  argent: { label: "Argent", hex: "#a1a1aa" },
  "bleu marine": { label: "Bleu marine", hex: "#1e3a8a" },
  bleu: { label: "Bleu", hex: "#2563eb" },
  vert: { label: "Vert", hex: "#16a34a" },
  orange: { label: "Orange", hex: "#ea580c" },
  jaune: { label: "Jaune", hex: "#eab308" },
  rose: { label: "Rose", hex: "#ec4899" },
  or: { label: "Or", hex: "#d4af37" },
};

const CATALOGUE_SUR_MESURE = [
  {
    id: "chevalet-multifonction",
    nom: "Chevalet multifonction",
    prixDepart: 35,
    description:
      "Présentoir de comptoir à plaque amovible : la plaque se glisse dans son encoche et se retourne pour afficher l'une ou l'autre face (avis Google, menu, promo du moment…). Tout s'adapte à votre marque : couleurs, design de la plaque, coins arrondis, logo, QR code ou puce NFC.",
    details: [
      "130 × 150 mm, inclinaison 20°",
      "Plaque réversible à deux faces",
      "Design et coins arrondis sur demande",
      "QR code ou puce NFC en option",
      "Imprimé en 3D (PLA)",
    ],
    modele: "../media/3d/chevalet-multifonction.glb",
    // Image affichée pendant le chargement du modèle 3D (fond transparent)
    affiche: "../media/images/modeles/chevalet-multifonction.webp",
    contact: "plv",
    // Onglets de couleurs : le premier est ouvert d'office,
    // « note » (facultative) s'affiche sous les pastilles
    groupes: [
      {
        id: "design",
        label: "Design",
        note: "Design d'exemple : je crée le vôtre ensuite. Le QR code reste noir sur blanc pour être toujours lisible.",
      },
      { id: "support", label: "Support" },
    ],
    // Chaque pièce colorable : matières du fichier GLB concernées
    // face : la plaque se retourne pour montrer la pièce modifiée
    // court : nom sur téléphone (un bouton par pièce)
    // sur : pièces placées derrière (avertissement si la couleur est la même)
    pieces: [
      { id: "base", groupe: "support", label: "Base", materiaux: ["Base", "Emboitement"], defaut: "noir" },
      { id: "avant", groupe: "support", label: "Plaque avant", materiaux: ["Plaque AV"], defaut: "noir", face: "avant" },
      { id: "arriere", groupe: "support", label: "Plaque arrière", materiaux: ["Plaque AR"], defaut: "noir", face: "arriere" },
      { id: "blocs", groupe: "design", label: "Blocs de couleur", court: "Blocs", materiaux: ["Fond rouge AV", "Fond rouge AR"], defaut: "bordeaux" },
      {
        id: "textes",
        groupe: "design",
        label: "Textes et cadre",
        court: "Textes",
        materiaux: ["Texte blanc AV", "Texte blanc AR", "Cadre AV", "Cadre AR"],
        defaut: "blanc",
        sur: ["avant", "arriere", "blocs"],
      },
      { id: "icones", groupe: "design", label: "Icônes (face arrière)", court: "Icônes", recap: "Icônes", materiaux: ["Icones jaunes AR"], defaut: "jaune", face: "arriere", sur: ["arriere"] },
    ],
    couleurs: Object.keys(COULEURS_SUR_MESURE),
    // Animations du GLB pour retourner la plaque
    retourner: { versArriere: "Retourner", versAvant: "Remettre" },
    // Cadrage : proche au repos, plus large pendant l'animation (plaque soulevée)
    camera: { repos: 108, reposMobile: 94, animation: 145, hausse: 0.03 },
    // vignette: "../media/images/...webp", // facultatif : sinon aperçu 3D
  },
];

function formatPrix(prix) {
  return `À partir de ${prix.toFixed(2).replace(".", ",")} €`;
}

function initSurMesure() {
  const picker = document.getElementById("configPicker");
  const viewer = document.getElementById("configViewer");
  if (!picker || !viewer || CATALOGUE_SUR_MESURE.length === 0) return;

  const els = {
    name: document.getElementById("configName"),
    price: document.getElementById("configPrice"),
    description: document.getElementById("configDescription"),
    details: document.getElementById("configDetails"),
    parts: document.getElementById("configParts"),
    flipBtns: document.querySelectorAll("[data-flip-plaque]"),
    facePill: document.getElementById("configFacePill"),
    recap: document.getElementById("configRecap"),
    requestBtn: document.getElementById("configRequestBtn"),
  };

  let modele = null;
  let choix = {}; // id de pièce -> clé de couleur
  let groupeActif = null; // onglet de couleurs affiché (ordinateur)
  let pieceActive = null; // pièce choisie (téléphone et tablette)
  let faceVoulue = null; // face à montrer dès que l'animation est finie
  let faceArriere = false;
  let enAnimation = false;

  // Téléphone et tablette : une pièce à la fois, tout tient sur un écran
  const petitEcran = window.matchMedia("(max-width: 63.99em)");

  // Un seul modèle : la liste n'apprend rien, elle est masquée
  // (elle revient d'elle-même dès le deuxième modèle du catalogue)
  document
    .getElementById("configModeles")
    ?.classList.toggle("is-single", CATALOGUE_SUR_MESURE.length === 1);

  /* --- Liste des modèles --- */
  picker.innerHTML = CATALOGUE_SUR_MESURE.map(
    (m) => `
      <button type="button" class="config-model" data-model="${m.id}">
        <span class="config-model__thumb">
          ${
            m.vignette
              ? `<img src="${m.vignette}" alt="" loading="lazy" />`
              : `<model-viewer src="${m.modele}" data-thumb="${m.id}" loading="lazy"
                  camera-orbit="60deg 75deg 105%" interaction-prompt="none"
                  environment-image="neutral" tone-mapping="commerce" exposure="0.9"
                  tabindex="-1" aria-hidden="true"></model-viewer>`
          }
        </span>
        <span class="config-model__info">
          <span class="config-model__name">${m.nom}</span>
          <span class="config-model__price">${formatPrix(m.prixDepart)}</span>
        </span>
      </button>`,
  ).join("");

  // Vignettes 3D : couleurs par défaut de chaque modèle
  picker.querySelectorAll("model-viewer[data-thumb]").forEach((mv) => {
    mv.addEventListener("load", () => {
      const m = CATALOGUE_SUR_MESURE.find((x) => x.id === mv.dataset.thumb);
      m?.pieces.forEach((piece) => {
        const hex = COULEURS_SUR_MESURE[piece.defaut].hex;
        piece.materiaux.forEach((nom) =>
          mv.model?.getMaterialByName(nom)?.pbrMetallicRoughness.setBaseColorFactor(hex),
        );
      });
    });
  });

  picker.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-model]");
    if (btn) selectModele(btn.dataset.model);
  });

  /* --- Couleurs appliquées au modèle 3D --- */
  function appliquerCouleurs() {
    if (!viewer.model || !modele) return;
    modele.pieces.forEach((piece) => {
      const hex = COULEURS_SUR_MESURE[choix[piece.id]].hex;
      piece.materiaux.forEach((nomMatiere) => {
        const mat = viewer.model.getMaterialByName(nomMatiere);
        mat?.pbrMetallicRoughness.setBaseColorFactor(hex);
      });
    });
  }

  function texteRecap() {
    const couleurs = modele.pieces
      .map((p) => `${(p.recap || p.label).toLowerCase()} ${COULEURS_SUR_MESURE[choix[p.id]].label.toLowerCase()}`)
      .join(", ");
    return `${modele.nom} — ${couleurs}`;
  }

  // Même couleur devant et derrière : l'élément ne se voit plus
  function avertissement() {
    const cas = modele.pieces.flatMap((p) =>
      (p.sur || [])
        .filter((id) => choix[id] === choix[p.id])
        .map((id) => {
          const fond = modele.pieces.find((x) => x.id === id);
          return `« ${p.recap || p.label} » et « ${fond.label} »`;
        }),
    );
    return cas.length
      ? ` À noter : ${cas.join(", ")} ont la même couleur, une partie du design ne se voit plus.`
      : "";
  }

  function majRecap() {
    els.recap.textContent = `Votre sélection : ${texteRecap()}.${avertissement()}`;
  }

  function renderPieces() {
    const mobile = petitEcran.matches;
    const groupes = modele.groupes || [];
    const groupe = mobile
      ? null
      : groupes.find((g) => g.id === groupeActif);
    const onglets = mobile
      ? ongletsPieces()
      : groupes.length
      ? `<div class="config-tabs" role="group" aria-label="Couleurs à modifier">
          ${groupes
            .map(
              (g) => `<button type="button" class="config-tab${g === groupe ? " is-selected" : ""}"
                data-groupe="${g.id}" aria-pressed="${g === groupe}">
                ${g.label}
                <span class="config-tab__dots" aria-hidden="true">${pastillesGroupe(g.id)}</span>
              </button>`,
            )
            .join("")}
        </div>`
      : "";
    const pieces = modele.pieces
      .filter((p) =>
        mobile ? p.id === pieceActive : !groupe || p.groupe === groupe.id,
      )
      .map(
        (piece) => `
        <fieldset class="config-part">
          <legend class="form-step__label">
            ${piece.label}
            <span class="config-part__value" id="configValue-${piece.id}">${COULEURS_SUR_MESURE[choix[piece.id]].label}</span>
          </legend>
          <div class="config-swatches">
            ${modele.couleurs
              .map((cle) => {
                const c = COULEURS_SUR_MESURE[cle];
                const actif = choix[piece.id] === cle;
                return `<button type="button" class="config-swatch${actif ? " is-selected" : ""}"
                  data-piece="${piece.id}" data-couleur="${cle}"
                  style="--swatch:${c.hex}" aria-pressed="${actif}"
                  aria-label="${piece.label} : ${c.label}" title="${c.label}"></button>`;
              })
              .join("")}
          </div>
        </fieldset>`,
      )
      .join("");
    const texteNote = (groupe || (mobile && groupes.find((g) => g.note)))?.note;
    const note = texteNote
      ? `<p class="config-parts__note">${texteNote}</p>`
      : "";
    els.parts.innerHTML = onglets + pieces + note;
  }

  // Petit écran : un bouton par pièce, celles du premier groupe d'abord
  function ongletsPieces() {
    const ordre = (modele.groupes || []).map((g) => g.id);
    const pieces = [...modele.pieces].sort(
      (a, b) => ordre.indexOf(a.groupe) - ordre.indexOf(b.groupe),
    );
    return `<div class="config-chips" role="group" aria-label="Élément à colorer">
      ${pieces
        .map(
          (p) => `<button type="button" class="config-chip${p.id === pieceActive ? " is-selected" : ""}"
            data-choix-piece="${p.id}" aria-pressed="${p.id === pieceActive}">
            <i style="--swatch:${COULEURS_SUR_MESURE[choix[p.id]].hex}" aria-hidden="true"></i>
            ${p.court || p.label}
          </button>`,
        )
        .join("")}
    </div>`;
  }

  petitEcran.addEventListener("change", () => {
    renderPieces();
    majFace();
  });

  // Aperçu des couleurs choisies, dans chaque onglet
  function pastillesGroupe(id) {
    return modele.pieces
      .filter((p) => p.groupe === id)
      .map((p) => `<i style="--swatch:${COULEURS_SUR_MESURE[choix[p.id]].hex}"></i>`)
      .join("");
  }

  els.parts.addEventListener("click", (e) => {
    const onglet = e.target.closest("[data-groupe]");
    if (onglet) {
      groupeActif = onglet.dataset.groupe;
      renderPieces();
      els.parts.querySelector(`[data-groupe="${groupeActif}"]`)?.focus();
      return;
    }
    const puce = e.target.closest("[data-choix-piece]");
    if (puce) {
      pieceActive = puce.dataset.choixPiece;
      renderPieces();
      els.parts
        .querySelector(`[data-choix-piece="${pieceActive}"]`)
        ?.focus({ preventScroll: true });
      montrerFace(modele.pieces.find((p) => p.id === pieceActive).face);
      return;
    }
    const btn = e.target.closest("[data-couleur]");
    if (!btn) return;
    const { piece, couleur } = btn.dataset;
    choix[piece] = couleur;
    els.parts
      .querySelectorAll(`[data-piece="${piece}"]`)
      .forEach((b) => {
        const actif = b === btn;
        b.classList.toggle("is-selected", actif);
        b.setAttribute("aria-pressed", String(actif));
      });
    const valeur = document.getElementById(`configValue-${piece}`);
    if (valeur) valeur.textContent = COULEURS_SUR_MESURE[couleur].label;
    const def = modele.pieces.find((p) => p.id === piece);
    const points = els.parts.querySelector(
      `[data-groupe="${def.groupe}"] .config-tab__dots`,
    );
    if (points) points.innerHTML = pastillesGroupe(def.groupe);
    els.parts
      .querySelector(`[data-choix-piece="${piece}"] i`)
      ?.style.setProperty("--swatch", COULEURS_SUR_MESURE[couleur].hex);
    appliquerCouleurs();
    majRecap();
    montrerFace(def.face);
  });

  /* --- Retourner la plaque (animation du GLB) --- */
  function majFace() {
    els.facePill.textContent = faceArriere ? "Face arrière" : "Face avant";
    els.flipBtns.forEach((b) => {
      // Bouton court dans la carte 3D (petit écran), complet sur ordinateur
      const court = b.classList.contains("viewer-flip");
      b.textContent = faceArriere
        ? court
          ? "Voir l'avant"
          : "Remettre la face avant"
        : court
          ? "Voir l'arrière"
          : "Retourner la plaque";
    });
  }

  // Pièce visible sur une seule face : la plaque se retourne pour la montrer
  // (après l'animation en cours s'il y en a une)
  function montrerFace(face) {
    faceVoulue = face || null;
    if (face && (face === "arriere") !== faceArriere) retourner();
  }

  let securite = null;
  let cibleRepos = null;

  // Petit écran : modèle un peu plus proche
  function distanceRepos() {
    const cam = modele.camera || {};
    return (petitEcran.matches && cam.reposMobile) || cam.repos || 105;
  }

  // Garde l'angle choisi par le visiteur, ne change que la distance
  function cadrer(enMouvement) {
    const cam = modele?.camera;
    if (!cam) return;
    const o = viewer.getCameraOrbit();
    const rayon = enMouvement ? cam.animation : distanceRepos();
    viewer.cameraOrbit = `${o.theta}rad ${o.phi}rad ${rayon}%`;
    if (enMouvement) {
      const t = viewer.getCameraTarget();
      cibleRepos = `${t.x}m ${t.y}m ${t.z}m`;
      viewer.cameraTarget = `${t.x}m ${t.y + cam.hausse}m ${t.z}m`;
    } else if (cibleRepos) {
      viewer.cameraTarget = cibleRepos;
    }
  }

  function finAnimation() {
    if (!enAnimation) return;
    clearTimeout(securite);
    enAnimation = false;
    faceArriere = !faceArriere;
    poseRepos();
    cadrer(false);
    els.flipBtns.forEach((b) => (b.disabled = false));
    majFace();
    montrerFace(faceVoulue);
  }

  // Pose au repos = 1re image de l'animation suivante (face avant ou arrière)
  function poseRepos() {
    viewer.pause();
    viewer.animationName = faceArriere
      ? modele.retourner.versAvant
      : modele.retourner.versArriere;
    viewer.currentTime = 0;
  }

  function retourner() {
    if (!modele?.retourner || enAnimation || !viewer.loaded) return;
    enAnimation = true;
    els.flipBtns.forEach((b) => (b.disabled = true));
    poseRepos();
    cadrer(true);
    viewer.play({ repetitions: 1 });
    // Sécurité : si l'animation ne se termine pas (onglet masqué…), on finit quand même
    securite = setTimeout(finAnimation, (viewer.duration || 2.3) * 1000 + 1500);
  }

  els.flipBtns.forEach((b) =>
    b.addEventListener("click", () => {
      faceVoulue = null;
      retourner();
    }),
  );

  viewer.addEventListener("finished", finAnimation);

  viewer.addEventListener("load", () => {
    appliquerCouleurs();
    // Position de départ : face avant, plaque en place
    if (modele?.retourner && !enAnimation) poseRepos();
  });

  /* --- Sélection d'un modèle --- */
  function selectModele(id) {
    // Recliquer sur le modèle affiché ne change rien : les couleurs sont gardées
    if (modele && modele.id === id) return;
    clearTimeout(securite);
    modele =
      CATALOGUE_SUR_MESURE.find((m) => m.id === id) || CATALOGUE_SUR_MESURE[0];
    choix = Object.fromEntries(modele.pieces.map((p) => [p.id, p.defaut]));
    groupeActif = modele.groupes?.[0].id || null;
    pieceActive = (
      modele.pieces.find((p) => p.groupe === groupeActif) || modele.pieces[0]
    ).id;
    faceVoulue = null;
    faceArriere = false;
    enAnimation = false;

    picker.querySelectorAll("[data-model]").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.model === modele.id);
      b.setAttribute("aria-pressed", String(b.dataset.model === modele.id));
    });

    els.name.textContent = modele.nom;
    els.price.textContent = formatPrix(modele.prixDepart);
    els.description.textContent = modele.description;
    els.details.innerHTML = modele.details.map((d) => `<li>${d}</li>`).join("");
    els.flipBtns.forEach((b) => {
      b.hidden = !modele.retourner;
      b.disabled = false;
    });
    els.facePill.hidden = !modele.retourner;
    cibleRepos = null;
    viewer.cameraTarget = "auto auto auto";
    viewer.cameraOrbit = `60deg 75deg ${distanceRepos()}%`;
    viewer.alt = `Modèle 3D personnalisable : ${modele.nom}`;
    const affiche = document.getElementById("configAffiche");
    if (affiche) {
      affiche.hidden = !modele.affiche;
      if (modele.affiche) affiche.src = modele.affiche;
    }
    viewer.src = modele.modele;

    renderPieces();
    majFace();
    majRecap();
  }

  /* --- Demande de devis : formulaire de l'accueil pré-rempli --- */
  els.requestBtn.addEventListener("click", () => {
    const message =
      `Bonjour, je suis intéressé(e) par le modèle « ${modele.nom} » ` +
      `(${formatPrix(modele.prixDepart).toLowerCase()}).\n` +
      `Couleurs choisies : ${modele.pieces
        .map((p) => `${p.recap || p.label} ${COULEURS_SUR_MESURE[choix[p.id]].label.toLowerCase()}`)
        .join(", ")}.\n\nMon texte / logo / lien à intégrer : `;
    try {
      sessionStorage.setItem("tadanoDevisMessage", message);
      sessionStorage.setItem("tadanoDevisModele", modele.nom);
    } catch (err) {
      /* stockage indisponible : le formulaire s'ouvrira sans le message */
    }
    window.location.href = `../index.html#devis-${modele.contact}`;
  });

  /* --- Rotation au doigt : l'indication disparaît une fois comprise --- */
  const hint = document.getElementById("configHint");
  const hintText = document.getElementById("configHintText");
  if (hintText && window.matchMedia("(pointer: coarse)").matches) {
    hintText.textContent = "↔ Glissez pour tourner";
  }
  viewer.addEventListener("camera-change", (e) => {
    if (e.detail.source === "user-interaction") hint?.classList.add("is-done");
  });

  // Modèle demandé dans l'adresse (#chevalet-multifonction) ou premier modèle
  const demande = window.location.hash.slice(1);
  selectModele(demande);
}

document.addEventListener("DOMContentLoaded", initSurMesure);
