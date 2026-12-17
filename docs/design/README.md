# Design

## La DA cible : « Ay »

- Source : le skill `ma-da` (dossier `Projets/ma-da` : `SKILL.md`, `DA.md`, `demo.html`). Lire `DA.md` avant toute interface.
- Audit : le skill `impeccable`.
- Clair et sombre obligatoires, `prefers-reduced-motion`, icônes Phosphor à la place des emoji.

## La maquette (lot 3)

Un fichier HTML avec 7 écrans (accueil, garde-robe, fiche pièce, ajout, tenues et composeur, calendrier, Moi), téléphone et ordinateur, clair et sombre. Elle doit être validée par Ayman avant de toucher à l'interface réelle (lot 7). Son emplacement sera noté ici quand elle existera.

## L'interface actuelle

- Jetons CSS : `src/app/styles/tokens.css`. Base : `base.css`. Couleurs par type de pièce : `pieceTypes.css`.
- Un CSS Module par composant, pas de Tailwind ni de bibliothèque de composants.
- Composants communs : `src/shared/ui/`.
- `maquette/DESIGN.md` et `maquette/DESIGN-v2.md` sont d'anciennes pistes (« Editorial Wardrobe »), pas la DA Ay.
