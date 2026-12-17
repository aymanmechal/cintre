# Supabase

Projet `pdurljcnffavtqvgtqdj`. Les changements de base passent par `supabase/migrations/` (Supabase CLI). `supabase/schema.sql` reprend l'état complet, pour un projet neuf.

## Migrations

| Fichier                            | Contenu                                                                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `20261217000000_etat_initial.sql`  | État relu dans la base avant le lot 6 : tables, règles, bucket, `get_shared_look`, historique. Marquée « appliquée ».                          |
| `20261217200000_regles_acces.sql`  | Droits de `anon` et `authenticated` réduits, tailles limitées, 50 partages par compte, bucket limité.                                          |
| `20261217200100_votes_limites.sql` | Votes par `vote_shared_look` seulement : un par navigateur et par partage, 500 par partage.                                                    |
| `20261217200200_quota_ia.sql`      | Table `ai_usage` et fonction `use_ai_quota` (quota des fonctions Gemini).                                                                      |
| `20261217210000_synchro_v2.sql`    | Lot 5 : tables `pieces`, `outfits`, `worn_entries`, `user_settings`, `sync_migrations`, `legacy_writes`, fonctions de migration et de reprise. |

Appliquer (depuis le dossier du dépôt, `HOME` = dossier de l'utilisateur pour trouver le jeton de `npx supabase login`) :

```sh
npx -y supabase@latest migration list --remote=pdurljcnffavtqvgtqdj
npx -y supabase@latest db push --remote=pdurljcnffavtqvgtqdj --dry-run
npx -y supabase@latest db push --remote=pdurljcnffavtqvgtqdj --yes
```

Sur un réseau sans IPv6, la CLI demande l'URL du pooler (`--remote=<url>`). Le 17/12/2026, la migration du lot 5 a été appliquée par la connexion `postgres` (texte du fichier dans une transaction, puis ligne ajoutée dans `supabase_migrations.schema_migrations`).

Une nouvelle migration : `supabase/migrations/<AAAAMMJJHHMMSS>_<nom>.sql`. Reporter le changement dans `schema.sql`. Copier les définitions touchées avant de pousser.

## Tables

| Table                                                | Colonnes                                                                                                                      | Accès                                                                                        |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `user_data`                                          | `user_id` (clé, lié à `auth.users`), `content` jsonb (< 5 Mo), `updated_at`                                                   | Compte connecté : lire, créer, modifier sa ligne. Pas de suppression. `anon` : rien.         |
| `user_data_history`                                  | `id`, `user_id`, `content`, `updated_at`, `replaced_at`                                                                       | Aucun accès par l'API. Remplie par le déclencheur `keep_user_data_history`, gardée 90 jours. |
| `shared_looks`                                       | `id` uuid, `user_id`, `title` (200 car.), `looks` jsonb (1 à 4 tenues, < 3 Mo)                                                | Compte connecté : lire, créer, supprimer ses partages, 50 au plus (`too_many_shares`).       |
| `look_votes`                                         | `id`, `shared_id`, `choice` (1 à 8 car.), `voter` uuid, `created_at`                                                          | Lire : l'auteur du partage. Écrire : seulement par `vote_shared_look`.                       |
| `ai_usage`                                           | `user_id`, `day`, `function_name`, `count`                                                                                    | Aucun accès par l'API. Écrite par `use_ai_quota`.                                            |
| `pieces`, `outfits`, `worn_entries`, `user_settings` | `user_id`, `id` texte, `list`, `data` jsonb (< 5 Mo), `deleted_at`, `created_at`, `updated_at` (déclencheur `touch_sync_row`) | Compte connecté : lire, créer, modifier ses lignes. Pas de suppression. `anon` : rien.       |
| `sync_migrations`                                    | `user_id`, `migrated_at`, `source_updated_at`, `result`                                                                       | Aucun accès par l'API. Écrite par `migrate_user_data`.                                       |
| `legacy_writes`                                      | `id`, `user_id`, `written_at`, `applied`, `ignored`                                                                           | Compte connecté : lire les siennes. Écrite par le déclencheur `import_legacy_user_data`.     |

## Fonctions SQL

- `get_shared_look(look_id)` : `security definer`, ouverte à `anon`. Rend le titre, les tenues et les choix des votes d'un partage (sans `voter`). Sert la page publique `/partage/:id`.
- `vote_shared_look(look_id, voter_id, vote_choice)` : `security definer`, ouverte à `anon`. Vérifie que le partage existe et que le choix lui va (`'0'` à `'3'` pour un sondage entre plusieurs tenues, `love`, `fire` ou `unsure` pour une seule). Un vote par `voter_id` et par partage, 500 votes par partage. Rend `true` si le vote compte. `voter_id` est tiré au hasard par le navigateur (`cintre.voterId`) : une personne peut voter de nouveau en vidant son navigateur, mais pas en boucle depuis la page.
- `use_ai_quota(function_name)` : `security definer`, ouverte à `authenticated` seulement. Compte un appel pour `auth.uid()` et rend `false` au-delà de la limite du jour.
- `migrate_my_user_data()` : `security definer`, ouverte à `authenticated` seulement. Copie le bloc `user_data` du compte dans les lignes, une seule fois (synchro v2, `docs/architecture/synchro.md`).
- `migrate_user_data(user_id)`, `import_legacy_content(owner, base, incoming)`, `legacy_records(content)`, `legacy_comparable(...)` : outils de la migration et de la reprise, appelables seulement par `postgres`. Mode d'emploi : `docs/runbooks/migrer-synchro-v2.md`.
- `keep_user_data_history()`, `limit_shared_looks()`, `import_legacy_user_data()` et `touch_sync_row()` : fonctions de déclencheur, que personne ne peut appeler.

## Stockage

Bucket privé `photos`. Chemin `<user_id>/<photoId>`. Chacun lit, ajoute, modifie et supprime seulement son dossier. 5 Mo par fichier, types `image/jpeg`, `image/png` et `image/webp`.

## Côté app

- Client : `src/shared/supabase/supabaseClient.ts`. Il vaut `null` sans `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (voir `.env.example`).
- Appels : `auth/api/authApi.ts`, `sync/api/rowsApi.ts`, `cloudApi.ts` (miroir `user_data`) et `photoCloudApi.ts`, `sharing/api/sharingApi.ts`, `shared/supabase/aiFunctions.ts` (utilisé par `recognizeApi.ts` et `stylistApi.ts`).

## Sauvegarde

Copie quotidienne sur le PC d'Ayman : `docs/runbooks/sauvegarder.md`.

## Lire la base

Accès : voir `CURRENT.md`, section « Accès à la base ». Écriture permise (carte blanche d'Ayman), avec une copie avant.
