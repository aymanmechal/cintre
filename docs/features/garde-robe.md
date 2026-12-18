# Garde-robe

Dossiers : `wardrobe`, `piece-form`, `trash`, `archive`. Visible en V1.

| Route                      | Page            |
| -------------------------- | --------------- |
| `/garde-robe`              | `WardrobePage`  |
| `/ajouter`                 | `AddPiecePage`  |
| `/ajouter/plusieurs`       | `AddPiecesPage` |
| `/garde-robe/:id/modifier` | `EditPiecePage` |
| `/corbeille`               | `TrashPage`     |
| `/archives`                | `ArchivePage`   |

## Ce que ça fait

- Pièces « Je l'ai » ou « Envie ». Recherche (nom, marque, taille, couleurs, type, sous-catégorie, tags), filtres (type, sous-catégorie, couleur, saison, tags, favoris), tri (récentes, nom, prix, oubliées) et regroupement par type.
- Sous-catégorie facultative (T-shirt, Longsleeve, Pull, Cardigan, Maillot de foot, Manteau, Jean, Baskets…), selon le type. Champ « Sous-catégorie » à côté du type dans le formulaire et sur les cartes de l'ajout de plusieurs photos ; remis à vide si le type change et qu'elle ne va plus. Devinée depuis le nom (`entities/piece/utils/subtypeGuess.ts`, mots dans `PIECE_SUBTYPE_KEYWORDS`) tant que l'utilisateur ne l'a pas choisie lui-même. Badge sur la fiche. Quand un seul type est choisi dans la garde-robe, ses sous-catégories s'affichent en puces sous les types. La fonction `recognize` ne la remplit pas.
- Mode « Sélectionner » : favoris, tags et sous-catégorie en une fois (`wardrobe/utils/bulkEdit.ts`), sur les pièces visibles. La sous-catégorie n'est proposée que si les pièces choisies ont toutes le même type. « Ranger d’après le nom (N) » pose la sous-catégorie devinée sur les pièces choisies qui n'en ont pas.
- Pièce oubliée : pas portée depuis 30 jours (`FORGOTTEN_AFTER_DAYS`).
- Fiche d'une pièce (`piece-form`) : photo principale et 3 autres au plus, recadrage, détourage, « Remplir avec la photo » (fonction `recognize`, compte connecté nécessaire), coût par port, tenues qui l'utilisent, « Avant d'acheter » sur une envie (tenues rendues possibles, pièces proches déjà possédées).
- Ajouter plusieurs photos (`/ajouter/plusieurs`, lien depuis Ajouter) : 20 photos au plus, une pièce par photo. Chaque photo est préparée comme dans l'ajout simple (`storePhotoFile`). Compte connecté : reconnaissance une photo après l'autre (`utils/recognitionQueue.ts`) ; la première erreur ou le quota du jour arrête la file, les pièces restantes se remplissent à la main. Une carte par pièce (nom, type, couleurs, « Je l'ai » ou envie). Le bouton ajoute tout par `useAddPiece` si chaque nom est valide, sinon rien n'est ajouté et les cartes « À compléter » sont signalées.
- Partage d'un lien vers l'app installée : `share_target` du manifeste ouvre `/ajouter?title=&text=&url=`, qui préremplit une envie (`piece-form/utils/sharedPiece.ts`).
- Formulaire d'une pièce : en validant avec une erreur, la page va au premier champ en erreur et lui donne le focus (`PieceForm`).
- Supprimer envoie à la corbeille, gardée 30 jours puis purgée au chargement. Vendue ou donnée envoie aux archives, d'où la pièce peut revenir.
- La disponibilité (à laver, au lavage, prêtée, en réparation) existe dans les données mais est masquée (`SHOW_AVAILABILITY = false`).

## À savoir

- Le modèle des pièces (types, lecture, contexte `WardrobeProvider`) est dans `src/entities/piece/`. La feature `wardrobe` ne garde que la page Garde-robe et ce qui lui est propre.
- `piece-form` n'importe qu'une autre feature, `shops` (voir `docs/architecture/vue-ensemble.md`).
- Lecture stricte des pièces et purge des photos orphelines : voir `docs/architecture/modele-donnees.md` et `synchro.md`.
