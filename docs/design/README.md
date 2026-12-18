# Design

## La DA cible : « Ay »

- Source : le skill `ma-da` (dossier `Projets/ma-da` : `SKILL.md`, `DA.md`, `demo.html`). Lire `DA.md` avant toute interface.
- Audit : le skill `impeccable`.
- Clair et sombre obligatoires, `prefers-reduced-motion`, icônes Phosphor à la place des emoji.

## La maquette (lot 3)

Un fichier HTML avec 7 écrans (accueil, garde-robe, fiche pièce, ajout, tenues et composeur, calendrier, Moi), téléphone et ordinateur, clair et sombre. Elle sert de référence pour l'interface réelle (lot 7).

- Fichier : `maquette/cintre-ay.html`, à ouvrir dans un navigateur, sans réseau. Polices dans `maquette/fonts/` (licences OFL), icônes Phosphor intégrées.
- Barre du haut : écran, téléphone (390 px) ou ordinateur (1440 px), clair ou sombre. Aussi par l'URL : `?ecran=…&theme=clair|sombre&appareil=telephone|ordinateur`.
- Vérifiée en 390, 768, 1024 et 1440 px : aucun débordement, contraste AA sur tout le texte visible.
- Choix validés par Ayman le 17/12/2026 : liste dans `CURRENT.md`, section « Lot 3 ».

## L'interface actuelle (lot 7)

L'app suit la DA Ay depuis le lot 7.

- Jetons CSS : `src/app/styles/tokens.css` (clair, sombre, et sombre automatique si l'appareil le demande). Base : `base.css`. Polices : `fonts.css` et `public/fonts/`. Couleurs par type de pièce : `pieceTypes.css`.
- Thème : le script de `index.html` pose `data-theme` avant l'affichage pour éviter un flash. Sans choix enregistré, le thème suit l'appareil.
- Icônes : `@phosphor-icons/react`, toujours avec `aria-hidden` à côté d'un texte. Pas d'emoji d'interface. Les emoji saisis par l'utilisateur restent.
- Boutons : `Primary` (corail, une action principale par écran), `Soft` (par défaut), `Quiet`, `Danger`. Tailles `Small`, `Medium`, `Large`.
- Autres composants Ay de `src/shared/ui/` : `IconButton`, `Badge` (teintes accent, menthe, neutre), `EmptyState` (avec icône), `LogoMark`, `PieceImage` (socle).
- Largeurs : 600, 900 (barre latérale) et 1200 px.
- Contraste : tous les textes des jetons passent AA (4,5:1) sur `--bg`, `--surface`, `--sunk` et `--accent-soft`, en clair et en sombre.
- Un CSS Module par composant, pas de Tailwind ni de bibliothèque de composants.
- Composants communs : `src/shared/ui/`.
- `maquette/DESIGN.md` et `maquette/DESIGN-v2.md` sont d'anciennes pistes (« Editorial Wardrobe »), pas la DA Ay.

## Écarts avec la maquette (lot 7)

Choix faits pendant l'intégration, validés par Ayman le 18/12/2026. Il préfère qu'on s'écarte de la maquette quand c'est mieux pour l'utilisateur :

- « Enregistré sur cet appareil » est dans le pied de page, pas dans la barre latérale.
- Accueil : la tenue météo reste derrière « Voir la tenue » ; les conseils sont visibles tout de suite. Les boutons de la météo et de la démo sont doux : une seule action corail par écran.
- Calendrier : la colonne du jour s'ouvre à partir de 1200 px (900 était trop étroit). Bouton « Aujourd'hui » gardé. Jours en « Lun, Mar… ». Légende « Tenue portée / Tenue prévue ».
- Moi : deux colonnes à partir de 1200 px. Le bouton « Installer l'app » n'apparaît que si le navigateur le propose.
- Fiche pièce : archiver et supprimer restent dans « Modifier ».
- Profil : « Tes couleurs » n'est plus replié. Bilan : la carte « jours notés » est mise en avant.
- Démo : les nouvelles illustrations n'ont plus de fond crème et ont un trait brun.
- Les noms des pièces ne sont plus en majuscules nulle part, y compris sur l'image de partage d'une tenue.
