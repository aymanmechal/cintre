# Sauvegarder la base

Supabase ne fait aucune sauvegarde sur l'offre gratuite (`backups: []`, pas de PITR). La copie de référence est faite par le dépôt privé `cintre-sauvegardes`.

## Copie automatique : dépôt privé `cintre-sauvegardes`

Depuis le 17/12/2026, le dépôt privé `aymanmechal/cintre-sauvegardes` lance un workflow GitHub Actions deux fois par jour (3 h 17 et 14 h 47 UTC). GitHub peut retarder ou sauter un créneau programmé : le 18/12, celui de la nuit n'est pas parti et la copie a été lancée à la main. Les deux créneaux évitent un jour sans copie.

- `public.dump` : `pg_dump` du schéma `public` (structure et données).
- `comptes-et-fichiers.dump` : données de `auth.users`, `auth.identities`, `storage.buckets` et `storage.objects`. Les comptes sont donc sauvegardés.
- `photos/` : toutes les photos du bucket.
- Une étape vérifie les deux archives (`pg_restore --list`) et le nombre de photos.

Chaque exécution garde un artefact 90 jours (onglet Actions du dépôt). Secrets du dépôt : `SUPABASE_DB_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. Après un changement du mot de passe de la base, mettre à jour `SUPABASE_DB_URL` (`gh secret set SUPABASE_DB_URL -R aymanmechal/cintre-sauvegardes`).

Rien de cela ne va dans `aymanmechal/cintre`, qui est public.

## Copie sur le PC, à la main

Depuis le 18/12/2026, plus de tâche Windows : le dépôt est passé dans `E:\AYMAN\Cintre` et Ayman n'en veut pas. Le script reste utilisable à la main depuis le dépôt :

```bash
node scripts/sauvegarde-supabase.mjs [dossier]
```

- Dossier par défaut : `Documents\Cintré-sauvegardes\` (ou `CINTRE_BACKUP_DIR`).
- Le script ne fait que lire : requêtes SQL `select` par l'API de gestion Supabase, puis téléchargement des photos. Jeton lu dans `%USERPROFILE%\.supabase\access-token` (créé par `npx supabase login`) ou dans `SUPABASE_ACCESS_TOKEN`. La clé `service_role` des photos est demandée à chaque passage, jamais écrite.
- Il écrit `AAAA-MM-JJ\` (un JSON par table de `public`, `storage-objects.json`, `resume.json`), `photos\` (seules les nouvelles sont téléchargées) et `journal.txt` (`ok` ou `ERREUR`). Il vérifie le nombre de lignes de chaque table et la taille de chaque photo. Il n'a pas les comptes.

Restaurer depuis une copie : `docs/runbooks/restaurer-donnees.md`. Le schéma complet est dans `supabase/migrations/`.
