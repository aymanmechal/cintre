# Supabase

Projet `pdurljcnffavtqvgtqdj`. Le schéma versionné est `supabase/schema.sql`. Il est écrit pour être rejoué (`if not exists`, `drop policy if exists`). Il n'y a pas d'outil de migration (lot 6).

Comparé à la base en lecture seule le 17 décembre 2026 : tables, règles d'accès, bucket et fonction SQL sont identiques au fichier. Aucun déclencheur.

## Tables

| Table          | Colonnes                                                                           | Règles d'accès (RLS)                                                 |
| -------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `user_data`    | `user_id` (clé, lié à `auth.users`), `content` jsonb, `updated_at`                 | lire, créer, modifier : seulement sa ligne. Pas de suppression.      |
| `shared_looks` | `id` uuid, `user_id`, `title` (200 car. max), `looks` jsonb (< 3 Mo), `created_at` | lire, créer, supprimer : seulement ses partages.                     |
| `look_votes`   | `id`, `shared_id`, `choice` (1 à 8 car.), `created_at`                             | créer : tout le monde, même sans compte. Lire : l'auteur du partage. |

- `user_data.content` : format de sauvegarde sans photos (voir `docs/architecture/modele-donnees.md`). Une ligne par compte, écrasée à chaque envoi.
- Fonction SQL `get_shared_look(look_id)` : `security definer`, ouverte à `anon`. Rend le titre, les tenues et tous les votes d'un partage. C'est elle qui sert la page publique `/partage/:id`.

## Stockage

Bucket privé `photos`. Chemin `<user_id>/<photoId>`. Chacun lit, ajoute, modifie et supprime seulement son dossier. Pas de limite de taille ni de type de fichier.

## Côté app

- Client : `src/shared/supabase/supabaseClient.ts`. Il vaut `null` sans `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
- Appels : `auth/api/authApi.ts`, `sync/api/cloudApi.ts` et `photoCloudApi.ts`, `sharing/api/sharingApi.ts`, `piece-form/api/recognizeApi.ts`, `stylist/api/stylistApi.ts`.

## Lire la base

Accès : voir `CURRENT.md`, section « Accès à la base ». Écriture permise (carte blanche d'Ayman), avec une copie avant.
