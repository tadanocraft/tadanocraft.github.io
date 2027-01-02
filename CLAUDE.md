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
- Texte `#ffffff`, gris clair `#a1a1aa`, gris subtil `#8a8a94` (contraste AA) ; texte bordeaux sur fond sombre : `--color-brand-text` `#e07a91` (le `#99344c` est trop sombre pour du texte).
- Police unique : **Satoshi** variable (`Satoshi-Variable.woff2`).
- Menu du haut (ordinateur, ≥ 64em) : onglet collé en haut, de la largeur du contenu (`--content-width` : 82 % de l'écran sur ordinateur, limite `--content-max` ; partagée avec `.linktree-shell` ; la hauteur des cartes de l'accueil suit : `--card-height`), coins arrondis en bas seulement, dégradé sombre + liseré bordeaux ; page active = encadré bordeaux qui glisse (`.site-navbar__indicator`, `initNavIndicator` : suit le survol, part de l'ancienne page au changement de page), se resserre au défilement (`.is-scrolled`, posé par `<tadano-header>` et par un petit script dans `404.html`), sans `backdrop-filter`.
- Menu du bas (déc. 2026, téléphone / tablette < 64em) : `.tab-bar` flottante, icône + mot : Accueil, Modèles, Réalisations (`#galerie`), Boutique, Contact (bordeaux), générée par `tabBarHtml` dans `js/main.js` et recopiée dans `404.html`. En haut, logo seul qui défile (masqué sur l'accueil : le grand logo suffit). Boutique affichée si `BOUTIQUE_DANS_MENU_BAS`. Place occupée : `--tab-space`. Cachée quand une fenêtre ou le clavier est ouvert ; plus fine sur la page Modèles (`.tab-bar--compact`).
- Unités `rem` / `clamp()`, layout Grid / Flexbox.
- Fond de page : bleu nuit `#07080d` + grille de points animée en vague (canvas, `DOT_WAVE` / `initDotWaveBackground` dans `js/main.js`) + lueurs violette / bordeaux en CSS (`.page-wrapper::before`). Sans JS ou avec « réduire les animations » : grille statique CSS. `fond_topo.webp` n'est plus utilisé. Vidéos d'en-tête `.webm` en rotation aléatoire.
- Logo (déc. 2026) : `media/images/identite/logo-tadano-craft.webp` (fond transparent, en-tête + menu) et `logo-tadano-craft-carre.webp` (fond nuit, JSON-LD). L'ancien logo (bandes dégradées, `tranche1.webp`) n'est plus utilisé ; il reste visible sur des photos / mockups (tote bag, panneau « Design graphique », porte-clé, plaquette 3D) en attendant de nouveaux visuels.
- Mascotte : personnage à tête de TV rétro (écran vert souriant, antenne, sweat bleu marine, gants blancs).

## Arborescence

```
/index.html                  Page Studio (accueil)
/404.html                    Erreur personnalisée
/CNAME, /robots.txt, /sitemap.xml, /llms.txt (résumé pour les IA)
/css/style.css               Styles globaux, Bento, modales, 3D, FAQ
/css/boutique.css            Fenêtre « Personnaliser », galerie, modale commande
/js/main.js                  STUDIO_CONFIG, header, modales, lightbox, carrousel 3D,
                             portfolio (REALISATIONS_PORTFOLIO), Instagram
/js/sur-mesure.js             CATALOGUE_SUR_MESURE, COULEURS_SUR_MESURE, configurateur
                             (couleurs par pièce, animation « retourner la plaque »)
/js/boutique-formes.js       Formes 3D aux dimensions choisies (FORMES)
/js/boutique.js              CONFIG_BOUTIQUE, catalogue CSV, galerie 3D, totaux,
                             formulaire de commande, COULEURS_FILAMENTS
/pages/boutique.html
/pages/sur-mesure.html          Modèles semi-sur-mesure + configurateur 3D (js/sur-mesure.js)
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
- **Boutique** (déc. 2026, en local) : Google Sheet « Tadano Craft — Boutique », public en lecture, donc jamais de données clients dedans (les commandes arrivent dans « Tadano Craft — Commandes », privé, onglet « Commandes » à ne pas renommer ; son onglet « Catalogue » ne sert plus). Lu par `CONFIG_BOUTIQUE.urlCatalogueCSV` / `urlCouleursCSV` (`js/boutique.js`). Les objets, prix, tailles, couleurs et stocks se gèrent dans le Sheet, pas dans le code ; son onglet « Mode d'emploi » explique tout.
  - Colonnes retrouvées par leur titre (sans accents ni majuscules) : `nom, statut, forme, motif, diametre, largeur, profondeur, hauteur, prix_min, prix_max, partie_1..4, couleurs_1..4, categorie, description, delai, image, modele_3d, quantite_max, lien_paiement` (`verification` est une aide, non lue par le site).
  - Tailles « 60-120 » ou « 90 » (mm, 20 à 256) ; prix arrondi à l'euro selon la surface ; statut « Masqué » = invisible ; une ligne fausse n'est ignorée que pour cet objet.
  - Galerie photo / 3D (`#modalProductGallery`) ouverte et fermée par `openModal` / `closeModal`, comme les autres fenêtres.
  - Formes dessinées par `js/boutique-formes.js` (`FORMES`, `.glb` créé dans le navigateur) ; parties dans l'ordre corps, couvercle, anneau, socle. Avec `modele_3d`, une matière est colorée si elle porte le nom d'une partie.
  - `CONFIG_BOUTIQUE.ouverte: true` : objets en ligne et vraies commandes ; statut « Test » = visible seulement en local. `false` = catalogue en préparation, commandes simulées en local.
- **Paiement** : `CONFIG_BOUTIQUE.lienPayPal` vide (aucun bouton de paiement affiché) tant qu'un lien PayPal vérifié n'est pas mis (`paypal.me/tadanocraft` n'existe pas) ; par la poste, paiement avant l'envoi seulement (`adapterPaiement`) ; `iban` = placeholder `"BE00 0000 0000 0000"` à remplacer.
- **Instagram** : flux Behold.so, `STUDIO_CONFIG.urlBeholdFeed`.
- **Viewer 3D** : `<model-viewer>` v3.1.1 (CDN Google), `camera-orbit="55deg 75deg 125%"` sur l'accueil, `max-camera-orbit="auto 90deg 160%"`.

## Infos commerciales (pour textes, CGV, FAQ)

- Fabrication 3D sur commande : 3 à 5 jours ouvrables (indicatif).
- Remise en main propre sur RDV (Charleroi < 15 km) : 2,00 €. Envoi suivi bpost / Mondial Relay (Belgique) : 5,50 €.
- Paiement à la livraison (espèces, carte NFC, PayPal, Lydia) ou en ligne / virement avant envoi.
- Rétractation 14 jours pour les articles standards ; exclue pour le sur-mesure (art. VI.53, 3°).

## Déjà fait

Structure complète, SEO local (JSON-LD `ProfessionalService` `#business` avec services, zone et `sameAs` ; `DesignAgency` n'existe pas dans schema.org), favicons sur toutes les pages, Bento 2x2 épuré, carte Google Maps mise à jour, portfolio auto + filtres, carrousel 3D (flèches, points, compteur, dézoom 130 %), validation formulaires, verrouillage scroll + bouton Retour mobile. Doublon `.header-pill` supprimé dans `@media (min-width: 64em)`.
Nettoyage (déc. 2026) : code JS factorisé (overlays, bouton magnétique), CSS mort et polices statiques supprimés, `bureau.webp` supprimé, images redimensionnées (≤ 1600 px, `fond_topo` 148 Ko), `backdrop-filter` retiré de la navbar et de `.modal-backdrop`, carrousel 3D initialisé uniquement depuis `MODELS_3D`.
Formulaire de contact en 4 étapes (type → précision + délai → description → coordonnées), `initContactStepper` / `CONTACT_PRECISIONS` dans `js/main.js`.
Accueil retravaillé (déc. 2026) : accroche `h1` visible, tout en blanc + pilules d'engagements (sans boutons dans l'en-tête) ; sur ordinateur, en-tête en deux colonnes : gros logo calé à gauche, accroche + pilules à droite, bas alignés (`align-items: end`) ; section « Réalisations récentes » (`featured: true`), bouton « Demander un projet similaire » (lightbox, pré-remplissage via `requestSimilarProject`), ancres `#services` / `#realisations` / `#galerie` (fenêtre « Mes réalisations ») / `#devis` (ouvre le formulaire ; ancien `#sur-mesure` toujours accepté), plus de bouton flottant (« Contact » du menu suffit), textes resserrés et majuscules à la française. CTA unique : « Demander un devis ».
Accueil sur téléphone (< 48em, bloc « ACCUEIL SUR TÉLÉPHONE » de `style.css`) : petit logo + grande accroche, 4 cartes, réalisations en bande à faire glisser, chevalet avec bouton « Choisir mes couleurs », contact ; bloc 3D du haut masqué ; textes propres au téléphone via `.phone-only` / `.phone-hidden`.
Fenêtre « Mes services » (déc. 2026, en local) : une carte par ligne au téléphone et en tablette, 3 rangées de 2 sur ordinateur (`.service-grid`, `.service-card`), vectorisation mise en avant (`.service-card--star`), bouton de devis seulement sur la vectorisation, type déjà choisi (`data-devis-type` / `data-devis-precision` ; choix de Valentino : pas de bouton sur chaque service). Images 4:5, 1200 × 1500 px, faites par Valentino plus tard (pas de photos de réalisations) ; image facultative pour vectorisation / stickers / goodies (`.service-card__media`, remplace l'icône).
Bloc 3D de l'accueil (déc. 2026, essai en local, ordinateur et tablette) : `#viewerCard` montre les modèles personnalisables de `MODELS_3D` (nom, prix, lien « Choisir mes couleurs » dans `.viewer-offer`) ; flèches, points et compteur masqués tant qu'il n'y a qu'un modèle (`.is-single`) ; bouton « Retourner la plaque » si le modèle a `retourner` (`initRetournement`, aussi sur la carte du téléphone, `initCarteTelephone`). Deux modèles : chevalet multifonction, puis Café Lofino (`chevalet-cafe-lofino.glb`, même chevalet, `etiquette` « Exemple de design », absent du configurateur ; face « Table réservée » montrée en premier : dans son `.glb`, plaque posée retournée et animations « Retourner » / « Remettre » inversées, à refaire si on le réexporte). Prix du chevalet à changer partout à la fois : `index.html` (2 fois), `MODELS_3D` (2 fois), `prixDepart` dans `js/sur-mesure.js`, nom et prix par défaut du panneau (`#configName`, `#configPrice`) et JSON-LD de `pages/sur-mesure.html`, `llms.txt`.
Page semi-sur-mesure (déc. 2026, en local) : `pages/sur-mesure.html`, chevalet multifonction (`media/3d/chevalet-multifonction.glb` : une matière par élément, même nom que l'objet : Base, Emboitement, Plaque AV/AR, Fond rouge AV/AR, Texte blanc AV/AR, Cadre AV/AR, Icones jaunes AR ; Fond blanc et Texte noir (QR code) non modifiables ; animations « Retourner » / « Remettre »), pastilles couleurs par pièce en deux onglets « Design » / « Support » (`groupes`), la plaque se retourne seule si la pièce choisie est sur l'autre face (`face`), « Demander ce modèle » → formulaire de l'accueil pré-rempli (`sessionStorage` `tadanoDevisMessage` + `tadanoDevisModele`, coché à l'étape 2, + `#devis-plv`), chevalet sur l'accueil (bloc 3D en haut à droite ; carte `#personnalisables` sur téléphone seulement), lien « Modèles » dans le menu (le mot « sur mesure » est réservé à l'accroche). Ordinateur : en-tête court, chevalet et couleurs visibles dès l'arrivée (carte 3D et panneau de même hauteur, sauf écran peu haut ≤ 52em où la carte 3D suit la hauteur de l'écran), bouton « Retourner la plaque » sous les couleurs, description dessous (`.config-about`) ; liste des modèles et étapes masquées tant qu'il n'y a qu'un modèle (`#configModeles.is-single`). Téléphone / tablette (< 64em) : tout l'essentiel sur un écran (nom + prix, modèle, un bouton par pièce `.config-chips` avec nom `court`, 12 couleurs visibles, « Demander ce modèle » collé juste au-dessus du menu du bas ; description ensuite), rien par-dessus le modèle, rotation directe au doigt (`touch-action="pan-y"`, sans bouclier sur cette page), image d'attente `affiche` (`media/images/modeles/`, 480 px, à refaire si le GLB change), étapes et pastilles d'en-tête masquées (accueil aussi).
Optimisation (déc. 2026) : GLB de l'accueil allégés (3,4 Mo → 1,3 Mo : sommets fusionnés + `KHR_mesh_quantization`, rendu identique), viewer de l'accueil en `loading="lazy"`, lueur bordeaux derrière les viewers, page Sur mesure dans sitemap / llms.txt / JSON-LD `Product`, lien « Sur mesure » aussi dans le menu de `404.html`, image de partage `media/images/identite/partage-reseaux.jpg` (1200×630, JPG pour la compatibilité WhatsApp / Facebook) sur l'accueil et Sur mesure, préchargement de Satoshi + preconnect du viewer, contour de focus clavier global. Nouveau GLB exporté : le faire optimiser de la même façon.
Réalisations triées par date (déc. 2026) : champ `date: "AAAA-MM-JJ"` dans `REALISATIONS_PORTFOLIO` (`realisationsParDate`) ; la carte « Mes réalisations » (`#realisationsStack`) tire 2 réalisations au hasard selon `APERCU_REALISATIONS` ("jour" par défaut, ou "heure" / "visite" / "recentes"), sans répéter la paire de la veille ; `apercu: false` exclut une photo du tirage ; la galerie commence par les plus récentes. `modele3d: "media/3d/….glb"` (facultatif) = étiquette « 3D » + bouton « Voir en 3D » dans la photo agrandie, `.glb` chargé à la demande (`afficherPhotoEn3D`) : Jacob, porte-clés et Café Lofino ; « Retourner la plaque » s'affiche si le `.glb` contient « Retourner » / « Remettre ». `vignette: true` = version légère 720 px dans `realisations/vignettes/` (même nom, facultatif ; le zoom garde l'original). `video: "media/videos/….webm"` (facultatif) = étiquette « Vidéo », lue en boucle sans son dans la photo agrandie (`afficherPhotoEnVideo` ; `file` = image d'attente) : borne pour tablette. Galerie remplie à la première ouverture (`avantOuverture`). Dates initiales = date d'ajout dans git (à corriger si besoin).
Accessibilité (déc. 2026) : focus clavier gardé dans les fenêtres et la lightbox puis rendu à l'élément d'origine (`setOverlayVisible`), lien « Aller au contenu » (`.skip-link`, posé par `<tadano-header>` et dans `404.html`), pied de page identique partout (Studio, Modèles personnalisables, Boutique, Mentions légales, Instagram ; sans séparateurs « • »), sauf Boutique non modifiée.
Visibilité IA (déc. 2026) : `llms.txt`, sitemap à jour, ancres `#devis-design` / `#devis-impression3d` / `#devis-plv` (formulaire pré-rempli). Toujours écrire « Tadano Craft » en entier (homonyme : Tadano Ltd, grues).

## À faire

1. **Boutique** : réglée, objets en statut « Test » jusqu'à l'inscription officielle ; ensuite vrais objets et une vraie commande de test.
2. **Montée en gamme (optionnel)**
   - Bloc « Qui je suis » (photo / mascotte + parcours) et avis clients (à fournir par Valentino).
   - Portfolio en mini-études de cas.
   - Boutique : pilules de réassurance, bouton vers `media/images/Boutique/nuancier.webp` dans la modale, affichage auto IBAN + référence `TC-AAMMJJ-XXXX` dès que le vrai IBAN est mis.
3. **Pistes futures**
   - Sur mesure : catalogue et couleurs disponibles par modèle lus depuis le Google Sheet (onglet dédié), comme la boutique ; autres modèles et designs de plaque.
   - Upload photo dans le formulaire de devis (stockage Google Drive via Apps Script).
   - Google Search Console (sitemap) + Google Business Profile.
   - `tadanocraft.be` en redirection 301 vers `.com`.
   - Compléter `mentions-legales.html` (nom, adresse, BCE, téléphone) et l'IBAN.

## Façon de travailler

- Ton : toujours à la première personne (« je »), jamais « nous » ni « le studio » (studio indépendant).

- Site volontairement centré sur une seule page d'accueil (esprit Linktree amélioré) : pas de nouvelles pages sans demande explicite. Exception validée : `pages/sur-mesure.html` (modèles semi-sur-mesure).

- Répondre en français.
- Faire des modifications ciblées ; montrer ce qui change et pourquoi.
- Respecter le formatage Prettier (formatOnSave actif dans VS Code).
- Ne pas commit / push sans demande explicite.

## Tenir ce fichier à jour

- Quand une tâche de « À faire » est terminée, la déplacer dans « Déjà fait » (une ligne courte).
- Quand une nouvelle règle de projet est décidée (convention, fichier clé, intégration), proposer la ligne à ajouter ici et l'ajouter après validation.
- Les préférences personnelles de travail (ton, façon d'expliquer) vont dans `~/.claude/CLAUDE.md`, pas ici.
- Garder ce fichier court : pas d'historique détaillé des sessions.
