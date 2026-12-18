# Restaurer des données

Du plus simple au plus lourd. Le cas réel de décembre 2026 est décrit dans `CURRENT.md`.

## 1. Sur l'appareil : « Données mises de côté »

Avant que le cloud remplace les données d'un appareil, l'app copie ce qui disparaîtrait (`cintre.snapshots`, 8 copies au plus, par compte). Cela n'existe que depuis le lot 1 (17 décembre 2026).

1. Sur l'appareil qui avait les données, se connecter au même compte.
2. Mon compte > « Données mises de côté » > Récupérer.
3. L'app ajoute les pièces, tenues et jours qui manquent, sans rien enlever, puis envoie le tout en ligne.

Les copies ne gardent pas les photos. Une photo revient si elle est encore dans le bucket `photos` (l'app n'y supprime jamais rien).

## 2. Lire la base en lecture seule

Procédure et pièges dans `CURRENT.md`, section « Accès à la base » (fichier de connexion hors dépôt, à ne jamais afficher). Toujours commencer par `SET default_transaction_read_only = on`.

Requêtes utiles :

```sql
select updated_at,
       jsonb_array_length(content->'wardrobe') as pieces,
       jsonb_array_length(content->'outfits') as tenues,
       jsonb_array_length(content->'wornLog') as jours
from public.user_data where user_id = '<uuid>';

select name, created_at from storage.objects
where bucket_id = 'photos' and name like '<uuid>/%' order by created_at;
```

`auth.sessions` et `auth.refresh_tokens` montrent l'activité par appareil. Depuis le 17/12/2026, chaque version remplacée de `user_data` est gardée 90 jours dans `user_data_history` (déclencheur `keep_user_data_history`, lisible seulement par le tableau de bord et la connexion `postgres`). Les anciennes versions d'un compte : `select replaced_at, jsonb_array_length(content->'wardrobe') from public.user_data_history where user_id = '<uuid>' order by replaced_at desc;`

## Depuis la synchro v2 (lot 5)

Les lignes (`pieces`, `outfits`, `worn_entries`, `user_settings`) font foi ; `user_data` n'est plus qu'un miroir. Rien n'y est effacé : une ligne supprimée garde ses données avec `deleted_at`.

```sql
select id, list, data->'piece'->>'title' as titre, deleted_at, updated_at
from public.pieces where user_id = '<uuid>' order by updated_at desc;

-- Faire revenir une ligne supprimée (copie de la ligne avant) :
update public.pieces set deleted_at = null where user_id = '<uuid>' and id = '<id>';
```

Les appareils la reprennent à la synchro suivante. Écritures des anciennes versions : `select * from public.legacy_writes where user_id = '<uuid>' order by written_at desc;`

## 3. Lire les données locales d'un navigateur

Chrome garde `localStorage` et IndexedDB dans `%LOCALAPPDATA%\Google\Chrome\User Data\Default\`. Copier le dossier avant de le lire. Un lecteur LevelDB écrit au lot 1 est dans `%LOCALAPPDATA%\Temp\cintre-recup\ldb_dump.py` (dépend de `cramjam`). Les photos d'IndexedDB sont des data URL.

## 4. Reconstruire et réécrire en base

Garder une copie de la ligne avant d'écrire.

1. Préparer le nouveau `content` hors du dépôt. Il doit passer `parseBackup` (version 1 ou 2 ; chaque pièce avec `id` et `price` nombres, `title`, un `pieceType` et un `status` connus). Garder les `id` d'origine pour que les tenues retrouvent leurs pièces.
2. Garder une copie de la ligne actuelle pour pouvoir revenir en arrière.
3. Faire fermer de force l'app sur l'écran d'accueil de l'iPhone et recharger les vieux onglets (voir `deployer.md`).
4. Un seul `UPDATE public.user_data` sur le compte concerné.
5. Ouvrir l'app sur un appareil et vérifier les pièces, les tenues et les photos.

L'import d'une sauvegarde par l'app est masqué en V1 (`AppFeature.Backup`). Il ne sert pas sans changer `V1_FEATURES`.

## 5. Depuis le dépôt privé `cintre-sauvegardes`

Copie automatique deux fois par jour (voir `sauvegarder.md`). Supabase n'en fait aucune sur l'offre gratuite.

1. Télécharger la copie voulue : `gh run list -R aymanmechal/cintre-sauvegardes`, puis `gh run download <id> -R aymanmechal/cintre-sauvegardes -D <dossier hors dépôt>`. Jamais dans `cintre`, qui est public.
2. Lire `user_data` sans rien restaurer en ligne : `pg_restore -f - --data-only -t user_data public.dump` (même idée pour `pieces`, `outfits`, `worn_entries`). Ou restaurer `public.dump` dans un Postgres local.
3. Reprendre les données du compte, puis suivre l'étape 4 ci-dessus (copie de la ligne actuelle, un seul `UPDATE`).
4. Une photo perdue du bucket se renvoie depuis `photos/photos/<user_id>/<photoId>`, au même chemin dans le bucket `photos`.
5. Un compte perdu est dans `comptes-et-fichiers.dump` (`auth.users`, `auth.identities`).

Une copie faite à la main sur le PC (`node scripts/sauvegarde-supabase.mjs`) a le même contenu en JSON, sans les comptes : `user_data.json` contient une ligne par compte (`user_id`, `content`, `updated_at`).
