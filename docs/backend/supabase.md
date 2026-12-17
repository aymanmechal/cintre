# Supabase

Projet `pdurljcnffavtqvgtqdj`. Les changements de base passent par `supabase/migrations/` (Supabase CLI). `supabase/schema.sql` reprend l'état complet, pour un projet neuf.

## Migrations

| Fichier                            | Contenu                                                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `20261217000000_etat_initial.sql`  | État relu dans la base avant le lot 6 : tables, règles, bucket, `get_shared_look`, historique. Marquée « appliquée ». |
| `20261217200000_regles_acces.sql`  | Droits de `anon` et `authenticated` réduits, tailles limitées, 50 partages par compte, bucket limité.                 |
| `20261217200100_votes_limites.sql` | Votes par `vote_shared_look` seulement : un par navigateur et par partage, 500 par partage.                           |
| `20261217200200_quota_ia.sql`      | Table `ai_usage` et fonction `use_ai_quota` (quota des fonctions Gemini).                                             |

Appliquer (depuis le dossier du dépôt, `HOME` = dossier de l'utilisateur pour trouver le jeton de `npx supabase login`) :

```sh
npx -y supabase@latest migration list --remote=pdurljcnffavtqvgtqdj
npx -y supabase@latest db push --remote=pdurljcnffavtqvgtqdj --dry-run
npx -y supabase@latest db push --remote=pdurljcnffavtqvgtqdj --yes
```

Une nouvelle migration : `supabase/migrations/<AAAAMMJJHHMMSS>_<nom>.sql`. Reporter le changement dans `schema.sql`. Copier les définitions touchées avant de pousser.

## Tables

| Table               | Colonnes                                                                       | Accès                                                                                        |
| ------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `user_data`         | `user_id` (clé, lié à `auth.users`), `content` jsonb (< 5 Mo), `updated_at`    | Compte connecté : lire, créer, modifier sa ligne. Pas de suppression. `anon` : rien.         |
| `user_data_history` | `id`, `user_id`, `content`, `updated_at`, `replaced_at`                        | Aucun accès par l'API. Remplie par le déclencheur `keep_user_data_history`, gardée 90 jours. |
| `shared_looks`      | `id` uuid, `user_id`, `title` (200 car.), `looks` jsonb (1 à 4 tenues, < 3 Mo) | Compte connecté : lire, créer, supprimer ses partages, 50 au plus (`too_many_shares`).       |
| `look_votes`        | `id`, `shared_id`, `choice` (1 à 8 car.), `voter` uuid, `created_at`           | Lire : l'auteur du partage. Écrire : seulement par `vote_shared_look`.                       |
| `ai_usage`          | `user_id`, `day`, `function_name`, `count`                                     | Aucun accès par l'API. Écrite par `use_ai_quota`.                                            |

## Fonctions SQL

- `get_shared_look(look_id)` : `security definer`, ouverte à `anon`. Rend le titre, les tenues et les choix des votes d'un partage (sans `voter`). Sert la page publique `/partage/:id`.
- `vote_shared_look(look_id, voter_id, vote_choice)` : `security definer`, ouverte à `anon`. Vérifie que le partage existe et que le choix lui va (`'0'` à `'3'` pour un sondage entre plusieurs tenues, `love`, `fire` ou `unsure` pour une seule). Un vote par `voter_id` et par partage, 500 votes par partage. Rend `true` si le vote compte. `voter_id` est tiré au hasard par le navigateur (`cintre.voterId`) : une personne peut voter de nouveau en vidant son navigateur, mais pas en boucle depuis la page.
- `use_ai_quota(function_name)` : `security definer`, ouverte à `authenticated` seulement. Compte un appel pour `auth.uid()` et rend `false` au-delà de la limite du jour.
- `keep_user_data_history()` et `limit_shared_looks()` : fonctions de déclencheur, que personne ne peut appeler.

## Stockage

Bucket privé `photos`. Chemin `<user_id>/<photoId>`. Chacun lit, ajoute, modifie et supprime seulement son dossier. 5 Mo par fichier, types `image/jpeg`, `image/png` et `image/webp`.

## Côté app

- Client : `src/shared/supabase/supabaseClient.ts`. Il vaut `null` sans `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (voir `.env.example`).
- Appels : `auth/api/authApi.ts`, `sync/api/cloudApi.ts` et `photoCloudApi.ts`, `sharing/api/sharingApi.ts`, `shared/supabase/aiFunctions.ts` (utilisé par `recognizeApi.ts` et `stylistApi.ts`).

## Sauvegarde

Copie quotidienne sur le PC d'Ayman : `docs/runbooks/sauvegarder.md`.

## Lire la base

Accès : voir `CURRENT.md`, section « Accès à la base ». Écriture permise (carte blanche d'Ayman), avec une copie avant.
