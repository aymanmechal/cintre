# Design

## La DA cible : « Ay »

- Source : le skill `ma-da` (dossier `Projets/ma-da` : `SKILL.md`, `DA.md`, `demo.html`). Lire `DA.md` avant toute interface.
- Audit : le skill `impeccable`.
- Clair et sombre obligatoires, `prefers-reduced-motion`, icônes Phosphor à la place des emoji.

## La maquette (lot 3)

Un fichier HTML avec 7 écrans (accueil, garde-robe, fiche pièce, ajout, tenues et composeur, calendrier, Moi), téléphone et ordinateur, clair et sombre. Elle doit être validée par Ayman avant de toucher à l'interface réelle (lot 7).

- Fichier : `maquette/cintre-ay.html`, à ouvrir dans un navigateur, sans réseau. Polices dans `maquette/fonts/` (licences OFL), icônes Phosphor intégrées.
- Barre du haut : écran, téléphone (390 px) ou ordinateur (1440 px), clair ou sombre. Aussi par l'URL : `?ecran=…&theme=clair|sombre&appareil=telephone|ordinateur`.
- Vérifiée en 390, 768, 1024 et 1440 px : aucun débordement, contraste AA sur tout le texte visible.
- Choix à valider : liste dans `CURRENT.md`, section « Lot 3 ».

## L'interface actuelle

- Jetons CSS : `src/app/styles/tokens.css`. Base : `base.css`. Couleurs par type de pièce : `pieceTypes.css`.
- Un CSS Module par composant, pas de Tailwind ni de bibliothèque de composants.
- Composants communs : `src/shared/ui/`.
- `maquette/DESIGN.md` et `maquette/DESIGN-v2.md` sont d'anciennes pistes (« Editorial Wardrobe »), pas la DA Ay.
