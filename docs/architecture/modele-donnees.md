# Modèle de données

## Sur l'appareil

Tout passe par `src/shared/utils/storage.ts` (JSON dans `localStorage`). Une écriture ratée (quota plein, navigation privée) s'affiche dans le pied de page (`SaveIndicator`). Colonne Dossier : `src/entities/<nom>/` pour `piece`, `outfit` et `worn-log`, `src/features/<nom>/` pour les autres.

| Clé `localStorage`    | Contenu                                        | Dossier    | Dans le cloud |
| --------------------- | ---------------------------------------------- | ---------- | ------------- |
| `cintre.wardrobe`     | pièces (`WardrobeItem[]`)                      | `piece`    | oui           |
| `cintre.trash`        | corbeille (`TrashedItem[]`), purgée après 30 j | `piece`    | oui           |
| `cintre.archive`      | pièces vendues ou données (`ArchivedItem[]`)   | `piece`    | oui           |
| `cintre.outfits`      | tenues (`Outfit[]`)                            | `outfit`   | oui           |
| `cintre.outfitTrash`  | corbeille des tenues (`TrashedOutfit[]`), 30 j | `outfit`   | oui           |
| `cintre.wornlog`      | calendrier (`WornEntry[]`)                     | `worn-log` | oui           |
| `cintre.tastes`       | 👍/👎 sur les idées (`liked`, `disliked`)      | `outfit`   | oui           |
| `cintre.snapshots`    | copies avant écrasement (8 max, par compte)    | `sync`     | non           |
| `cintre.sync`         | état de synchro du compte (empreintes, heures) | `sync`     | non           |
| `cintre.budget`       | budget du mois                                 | `stats`    | non           |
| `cintre.suitcase`     | voyage et pièces cochées                       | `suitcase` | non           |
| `cintre.weatherPlace` | lieu choisi pour la météo                      | `weather`  | non           |
| `cintre.votedShares`  | partages déjà votés                            | `sharing`  | non           |
| `cintre.theme`        | clair ou sombre                                | `theme`    | non           |
| `cintre.firstSteps`   | `"hidden"` si « Premiers pas » est masqué      | `home`     | non           |

Photos : IndexedDB, base `cintre-photos`, magasin `photos`. Clé = identifiant de photo (`crypto.randomUUID()`), valeur = data URL (JPEG de 800 px maximum, ou WebP transparent après détourage). Code : `src/shared/photos/`.

## Les types principaux

- `Piece` (`src/entities/piece/types/piece.ts`) : `id` (nombre), `title`, `brand`, `pieceType`, `subtype` (sous-catégorie ou `null`), `price`, `thumbnail`, `photoId`, `extraPhotoIds` (3 max), `color`, `secondaryColor`, `season`, `size`, `material`, `boughtOn`, `productUrl`, `isFavorite`, `tags`.
- `WardrobeItem` : `piece`, `status` (`owned` « Je l'ai » ou `wanted` « Envie »), `availability` (masquée à l'écran par `SHOW_AVAILABILITY = false`), `lastWornOn`.
- `TrashedItem` = `item` + `deletedOn`. `ArchivedItem` = `item` + `reason` (`vendue`, `donnee`) + `archivedOn`.
- `Outfit` : `id` (UUID), `name`, `pieceIds`, `note`, `score`, `occasion`. `TrashedOutfit` = `outfit` + `deletedOn`.
- `WornEntry` : `id` (UUID), `date` (`AAAA-MM-JJ`), `outfitId`. Date passée = portée, date future = prévue.

Identifiants des pièces : `-Date.now()` pour une pièce créée (`piece-form/utils/customPiece.ts`), négatifs aussi pour la démo. D'anciennes pièces ont un id positif. Les tenues citent les pièces par `id` : une pièce disparue rend la tenue incomplète.

## Lecture des données

- `parseWardrobe`, `parseTrash`, `parseArchive` (`entities/piece/utils/wardrobeStorage.ts`) gardent une pièce seulement si `id` et `price` sont des nombres, `title` un texte, `pieceType` connu et `status` connu. Le reste est écarté sans message. C'est ce qui a vidé la garde-robe d'Ayman (voir `CURRENT.md`).
- `toPiece` (`entities/piece/utils/pieceMigration.ts`) complète les anciens formats de pièce.
- `subtype` (`entities/piece/constants/subtypes.ts`) dépend du type : `PIECE_SUBTYPES_BY_TYPE`. Absent, inconnu ou qui ne va pas avec le type : lu `null`, la pièce reste. Les maillots de foot sont des Hauts avec `subtype: "maillot-foot"`, jamais un nouveau `pieceType` (une ancienne version écarterait la pièce).
- Une version sans `subtype` le retire en lisant la pièce. Elle ne renvoie pas la ligne pour autant (même empreinte qu'en ligne) ; mais si la pièce est modifiée sur cette version, ou si une version d'avant le lot 5 réécrit le bloc `user_data` (reprise par le déclencheur), le sous-type est perdu. La pièce, elle, reste.
- Le type `vestes` existe dans l'app mais pas dans la fonction `recognize`.

## Format de sauvegarde (aussi utilisé par le miroir `user_data`)

`src/features/backup/` : `{ version, exportedOn, wardrobe, trash, archive, outfits, wornLog, photos, tastes?, outfitTrash? }`. Version écrite : 2. Versions lues : 1 et 2. `photos` contient les data URL dans un fichier exporté, et reste vide `{}` dans le miroir.

## Dans le cloud (Supabase)

- **Lignes (synchro v2, lot 5)** : `pieces`, `outfits`, `worn_entries`, `user_settings`. Colonnes communes : `user_id`, `id` (texte : `piece.id`, id de tenue ou de port, `tastes`), `list` (`active`, `trash`, `archive`), `data` (jsonb, l'élément au format de l'app), `deleted_at` (suppression douce), `created_at`, `updated_at` (posé par la base). Clé `(user_id, id)`.

  | Table           | `list = active`  | `list = trash`          | `list = archive`               |
  | --------------- | ---------------- | ----------------------- | ------------------------------ |
  | `pieces`        | `WardrobeItem`   | `{ item, deletedOn }`   | `{ item, reason, archivedOn }` |
  | `outfits`       | `Outfit`         | `{ outfit, deletedOn }` | —                              |
  | `worn_entries`  | `WornEntry`      | —                       | —                              |
  | `user_settings` | goûts (`tastes`) | —                       | —                              |

- `sync_migrations` : comptes dont le bloc a été copié dans les lignes. `legacy_writes` : écritures d'anciennes versions reprises par le déclencheur (voir `synchro.md`).
- `public.user_data` : une ligne par compte (`user_id`, `content` jsonb, `updated_at`). Depuis le lot 5, c'est un miroir des lignes écrit par la v2 (`syncVersion: 2`) pour les anciennes versions. Chaque version remplacée est gardée 90 jours dans `user_data_history`.
- Bucket privé `photos` : un fichier par photo, chemin `<user_id>/<photoId>`.
- `shared_looks` et `look_votes` : partage de tenues (voir `docs/backend/supabase.md`).
