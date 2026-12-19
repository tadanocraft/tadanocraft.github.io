# CLAUDE.md — Tadano Craft (tadanocraft.com)

Contexte du projet pour Claude Code. À lire avant toute modification.

## Le projet

- Site vitrine + boutique du studio **Tadano Craft** (Charleroi, Belgique) : design graphique 2D, impression 3D sur mesure, supports PLV 3D (présentoirs, chevalets NFC / QR).
- Zone desservie : Charleroi, Walcourt, Gerpinnes, Loverval, Hainaut.
- Contact : contact@tadanocraft.com — Instagram, Facebook, Pinterest : `tadanocraft`.
- Hébergement : GitHub Pages, dépôt `tadanocraft/tadanocraft.github.io`, branche `main`, domaine via `CNAME` (tadanocraft.com).

## Règles absolues

- **Stack : HTML5 sémantique + CSS3 + JavaScript vanilla (`"use strict"`).** Aucun framework, aucune dépendance npm, aucun build step. Le site doit fonctionner tel quel sur GitHub Pages.
- **TVA : franchise art. 56bis (TVA non applicable).** Ne jamais afficher « TVA incluse » ni aucun montant de TVA.
- **Ne jamais appliquer de `backdrop-filter` au-dessus du canvas `<model-viewer>`.**
- Garder le bouclier tactile mobile `#viewerScrollGuard` (le viewer 3D ne doit pas bloquer le scroll).
- Ne pas casser : verrouillage du scroll (`html.has-overlay-open`), gestion du bouton Retour mobile (`popstate` / `overlayStack`), validation des formulaires + filtre anti-troll (`TadanoValidator`).
- `404.html` utilise des chemins absolus (`/…`).
- Images en `.webp`, vidéos en `.webm`, légères.
- Avant de supprimer un fichier, vérifier qu'il n'est référencé nulle part (grep).

## Direction artistique

- Ambiance sombre, minimaliste, « atelier de précision », Bento UI.
- Fond `#111111` ; cartes `#1b1b1e` / `#161618` avec `--card-bg-gradient` et `--card-inner-shadow`.
- Accent bordeaux `#7f2b3f` (hover `#99344c`), dégradés en `oklch`.
- Texte `#ffffff`, gris clair `#a1a1aa`, gris subtil `#71717a`.
- Police unique : **Satoshi** variable (`Satoshi-Variable.woff2`).
- Unités `rem` / `clamp()`, layout Grid / Flexbox.
- Fond de page : bleu nuit `#07080d` + grille de points animée en vague (canvas, `DOT_WAVE` / `initDotWaveBackground` dans `js/main.js`) + lueurs violette / bordeaux en CSS (`.page-wrapper::before`). Sans JS ou avec « réduire les animations » : grille statique CSS. `fond_topo.webp` n'est plus utilisé. Vidéos d'en-tête `.webm` en rotation aléatoire.
- Mascotte : personnage à tête de TV rétro (écran vert souriant, antenne, sweat bleu marine, gants blancs).

## Arborescence

```
/index.html                  Page Studio (accueil)
/404.html                    Erreur personnalisée
/CNAME, /robots.txt, /sitemap.xml, /llms.txt (résumé pour les IA)
/css/style.css               Styles globaux, Bento, modales, 3D, FAQ
/css/boutique.css            Pastilles couleurs, galerie, modale commande
/js/main.js                  STUDIO_CONFIG, header, modales, lightbox, carrousel 3D,
                             portfolio (REALISATIONS_PORTFOLIO), Instagram
/js/boutique.js              CONFIG_BOUTIQUE, catalogue CSV, galerie 3D, totaux,
                             formulaire de commande, COULEURS_FILAMENTS
/pages/boutique.html
/pages/mentions-legales.html Mentions légales, CGV, RGPD
/media/3d/                   Modèles .glb
/media/images/{Boutique,Services,identite,realisations}/
/media/videos/               Vidéos .webm d'en-tête
```

## Intégrations

- **Apps Script** (formulaires Devis + Commandes) : `STUDIO_CONFIG.urlGoogleScript` dans `js/main.js`. Envoi POST en `URLSearchParams`, `mode: "no-cors"`.
  - Contact : `type_projet, projet, nom, email, phone, societe, tva` (formulaire en 4 étapes : `type_projet` = « Type — Précision », délai ajouté à la fin de `projet` ; les radios `etape_*` ne sont pas envoyés)
  - Commande : `produit, prix, stripe_url, option, quantite, livraison, paiement, client, email, telephone, adresse, coordonnees, societe, tva, cgv, reference` (référence au format `TC-AAMMJJ-XXXX`, générée par `createOrderReference`)
  - Ne pas renommer ces champs sans adapter le script Apps Script.
  - Champ piège anti-robots `site_web` (`.form-trap`, `TadanoSpamGuard`) dans les deux formulaires : s'il est rempli, rien n'est envoyé ; il n'est jamais transmis au script.
- **Catalogue boutique** : CSV public Google Sheets, `CONFIG_BOUTIQUE.urlCatalogueCSV` dans `js/boutique.js`.
  - Colonnes (minuscules + underscores) : `nom, categorie, prix, description, statut, delai, options, image, modele_3d, quantite_max, lien_paiement` (le Sheet utilise `Modeles_3D`, accepté via `HEADER_ALIASES`)
  - `image` et `options` : valeurs multiples séparées par des virgules ; `options` correspond à `COULEURS_FILAMENTS`.
  - Badge stock auto : En stock / Stock faible / Rupture de stock / Impression sur commande.
- **Paiement** : PayPal `https://paypal.me/tadanocraft` ; `iban` = placeholder `"BE00 0000 0000 0000"` à remplacer.
- **Instagram** : flux Behold.so, `STUDIO_CONFIG.urlBeholdFeed`.
- **Viewer 3D** : `<model-viewer>` v3.1.1 (CDN Google), `camera-orbit="35deg 65deg 130%"`, `max-camera-orbit="auto 90deg 160%"`.

## Infos commerciales (pour textes, CGV, FAQ)

- Fabrication 3D sur commande : 3 à 5 jours ouvrables (indicatif).
- Remise en main propre sur RDV (Charleroi < 15 km) : 2,00 €. Envoi suivi bpost / Mondial Relay (Belgique) : 5,50 €.
- Paiement à la livraison (espèces, carte NFC, PayPal, Lydia) ou en ligne / virement avant envoi.
- Rétractation 14 jours pour les articles standards ; exclue pour le sur-mesure (art. VI.53, 3°).

## Déjà fait

Structure complète, SEO local (JSON-LD `ProfessionalService` `#business` avec services, zone et `sameAs` ; `DesignAgency` n'existe pas dans schema.org), favicons sur toutes les pages, Bento 2x2 épuré, carte Google Maps mise à jour, portfolio auto + filtres, carrousel 3D (flèches, points, compteur, dézoom 130 %), validation formulaires, verrouillage scroll + bouton Retour mobile. Doublon `.header-pill` supprimé dans `@media (min-width: 64em)`.
Nettoyage (déc. 2026) : code JS factorisé (overlays, bouton magnétique), CSS mort et polices statiques supprimés, `bureau.webp` supprimé, images redimensionnées (≤ 1600 px, `fond_topo` 148 Ko), `backdrop-filter` retiré de la navbar et de `.modal-backdrop`, carrousel 3D initialisé uniquement depuis `MODELS_3D`.
Formulaire de contact en 4 étapes (type → précision + délai → description → coordonnées), `initContactStepper` / `CONTACT_PRECISIONS` dans `js/main.js`.
Accueil retravaillé (déc. 2026) : accroche `h1` visible + boutons « Demander un devis » / « Voir les réalisations » + pilules d'engagements, section « Réalisations récentes » (`featured: true`), bouton « Demander un projet similaire » (lightbox + viewer 3D, pré-remplissage via `requestSimilarProject`), ancres `#services` / `#realisations` / `#sur-mesure`, bouton flottant en bas à droite masqué près de l'en-tête et du contact, textes resserrés et majuscules à la française. CTA unique : « Demander un devis ».
Visibilité IA (déc. 2026) : `llms.txt`, sitemap à jour, ancres `#devis-design` / `#devis-impression3d` / `#devis-plv` (formulaire pré-rempli). Toujours écrire « Tadano Craft » en entier (homonyme : Tadano Ltd, grues).

## À faire

1. **Boutique** : pas encore ouverte, catalogue Google Sheets volontairement vide (ne pas le signaler comme un bug). À l'ouverture : remplir le catalogue, relire `js/boutique.js` / `css/boutique.css`.
2. **Montée en gamme (optionnel)**
   - Bloc « Qui je suis » (photo / mascotte + parcours) et avis clients (à fournir par Valentino).
   - Lueur radiale bordeaux derrière `<model-viewer>`.
   - Portfolio en mini-études de cas.
   - Boutique : pilules de réassurance, bouton vers `media/images/Boutique/nuancier.webp` dans la modale, affichage auto IBAN + référence `TC-AAMMJJ-XXXX` dès que le vrai IBAN est mis.
3. **Pistes futures**
   - AR sur `<model-viewer>` (`ar ar-modes="webxr scene-viewer quick-look"`) + posters `.webp`.
   - Upload photo dans le formulaire de devis (stockage Google Drive via Apps Script).
   - Google Search Console (sitemap) + Google Business Profile.
   - `tadanocraft.be` en redirection 301 vers `.com`.
   - Compléter `mentions-legales.html` (nom, adresse, BCE, téléphone) et l'IBAN.

## Façon de travailler

- Site volontairement centré sur une seule page d'accueil (esprit Linktree amélioré) : pas de nouvelles pages sans demande explicite.

- Répondre en français.
- Faire des modifications ciblées ; montrer ce qui change et pourquoi.
- Respecter le formatage Prettier (formatOnSave actif dans VS Code).
- Ne pas commit / push sans demande explicite.

## Tenir ce fichier à jour

- Quand une tâche de « À faire » est terminée, la déplacer dans « Déjà fait » (une ligne courte).
- Quand une nouvelle règle de projet est décidée (convention, fichier clé, intégration), proposer la ligne à ajouter ici et l'ajouter après validation.
- Les préférences personnelles de travail (ton, façon d'expliquer) vont dans `~/.claude/CLAUDE.md`, pas ici.
- Garder ce fichier court : pas d'historique détaillé des sessions.
