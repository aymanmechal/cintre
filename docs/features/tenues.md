# Tenues

Dossiers : `outfits`, `sharing`, `lookbook`, `compatibility`, `stylist`.

| Route                    | Page                | V1                    |
| ------------------------ | ------------------- | --------------------- |
| `/tenues`                | `OutfitsPage`       | oui                   |
| `/tenues/idees/:ids`     | `OutfitIdeasPage`   | oui                   |
| `/tenues/couleur/:color` | `ColorIdeasPage`    | oui                   |
| `/lookbook`              | `LookbookPage`      | oui                   |
| `/partage/:id`           | `SharedOutfitPage`  | oui, page publique    |
| `/associations`          | `CompatibilityPage` | non (`Compatibility`) |
| `/styliste`              | `StylistPage`       | non (`Stylist`)       |

## Ce que ça fait

- Deux onglets : « Créer » (composeur par place : veste, haut, bas, chaussures, accessoire) et « Mes tenues ».
- Composeur : sélecteur de pièces paginé avec recherche, tenue aléatoire, occasion facultative, « Je garde N pièces : voir des idées ».
- Idées de tenues (`entities/outfit/utils/combinations.ts`) : à partir d'une ou plusieurs pièces gardées, complète avec des pièces possédées et disponibles (jamais robe avec un bas, jamais été avec hiver), écarte les tenues déjà faites et classe par harmonie des couleurs, favoris et goûts (👍/👎 dans `cintre.tastes`).
- Liste : 4 tenues par page, recherche, filtre par occasion, note et score, variante, remplacement d'une pièce, comparaison de 2 à 3 tenues, export en image PNG.
- Supprimer une tenue est définitif.
- Partage (`sharing`) : affiché pour un compte connecté (`useCanShare`). Crée une image JPEG dans `shared_looks` et un lien public `/partage/:id`. Les visiteurs réagissent ou votent (`look_votes`). Panneau « Mes tenues partagées » pour copier ou arrêter un partage.
- Lookbook : une tenue par page, la plus récente d'abord.
- Associations (masqué) : graphe des pièces qui vont ensemble, 5 pièces indispensables, pièces isolées.
- Styliste (masqué) : envoie l'envie et les pièces (sans photo ni prix) à la fonction `stylist`, ne garde que des pièces possédées.

## À savoir

- Le modèle des tenues (types, lecture, idées de tenues, contexte `OutfitsProvider`) est dans `src/entities/outfit/`. `outfits` importe `sharing` pour les boutons de partage, jamais l'inverse.
- Les tenues citent les pièces par `id` : une pièce perdue laisse une tenue incomplète.
