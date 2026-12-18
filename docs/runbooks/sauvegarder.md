# Sauvegarder la base

Supabase ne fait aucune sauvegarde sur l'offre gratuite (`backups: []`, pas de PITR). Depuis le 17/12/2026, une copie est faite chaque jour sur le PC d'Ayman.

## Ce qui tourne

- Tâche Windows « Cintre - sauvegarde Supabase » : tous les jours à 13 h, ou à la prochaine ouverture de session si le PC était éteint.
- Elle lance `node scripts/sauvegarde-supabase.mjs` depuis `C:\Users\ayman\Desktop\Projets\Cintré` (le dossier principal, branche `main`).
- Le script ne fait que lire : requêtes SQL `select` par l'API de gestion Supabase, puis téléchargement des photos.
- Il lit le jeton de l'API de gestion dans `%USERPROFILE%\.supabase\access-token` (créé par `npx supabase login`) ou dans `SUPABASE_ACCESS_TOKEN`. La clé `service_role` des photos est demandée à chaque passage, jamais écrite.

## Où sont les copies

Dans `C:\Users\ayman\Documents\Cintré-sauvegardes\` (autre dossier : `node scripts/sauvegarde-supabase.mjs <dossier>` ou `CINTRE_BACKUP_DIR`) :

- `AAAA-MM-JJ\` : un fichier JSON par table de `public` (toutes, y compris les nouvelles), `storage-objects.json` (liste des fichiers du bucket avec leur taille) et `resume.json` (nombre de lignes). Un second passage le même jour remplace le dossier du jour.
- `photos\photos\<user_id>\<photoId>` : les photos du bucket. Seules les nouvelles sont téléchargées.
- `journal.txt` : une ligne par passage, `ok` ou `ERREUR`.

Le script vérifie que chaque fichier relu a autant de lignes que la table et que chaque photo a la taille annoncée par le bucket. Sinon il écrit `ERREUR` et sort en échec. Rien n'est jamais effacé : environ 50 ko par jour, plus les nouvelles photos.

## Vérifier

1. Ouvrir `journal.txt` : la dernière ligne doit dater du jour et dire `ok`.
2. Lancer la tâche à la main : `Start-ScheduledTask -TaskName 'Cintre - sauvegarde Supabase'` (PowerShell), puis relire `journal.txt`.

Recréer la tâche (PowerShell) :

```powershell
$action = New-ScheduledTaskAction -Execute (Get-Command node).Source -Argument '"C:\Users\ayman\Desktop\Projets\Cintré\scripts\sauvegarde-supabase.mjs"'
$trigger = New-ScheduledTaskTrigger -Daily -At 13:00
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
Register-ScheduledTask -TaskName 'Cintre - sauvegarde Supabase' -Action $action -Trigger $trigger -Settings $settings -Force
```

## Seconde copie, hors du PC : dépôt privé `cintre-sauvegardes`

Depuis le 17/12/2026, le dépôt privé `aymanmechal/cintre-sauvegardes` lance un workflow GitHub Actions deux fois par jour (3 h 17 et 14 h 47 UTC). GitHub peut retarder ou sauter un créneau programmé : le 18/12, celui de la nuit n'est pas parti et la copie a été lancée à la main. Les deux créneaux évitent un jour sans copie.

- `public.dump` : `pg_dump` du schéma `public` (structure et données).
- `comptes-et-fichiers.dump` : données de `auth.users`, `auth.identities`, `storage.buckets` et `storage.objects`. Les comptes sont donc sauvegardés.
- `photos/` : toutes les photos du bucket.
- Une étape vérifie les deux archives (`pg_restore --list`) et le nombre de photos.

Chaque exécution garde un artefact 90 jours (onglet Actions du dépôt). Secrets du dépôt : `SUPABASE_DB_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. Après un changement du mot de passe de la base, mettre à jour `SUPABASE_DB_URL` (`gh secret set SUPABASE_DB_URL -R aymanmechal/cintre-sauvegardes`).

Rien de cela ne va dans `aymanmechal/cintre`, qui est public.

## Limites

- La copie du PC n'a pas les comptes ; celle du dépôt privé les a.
- Le schéma complet est dans `supabase/migrations/`.

Restaurer depuis une copie : `docs/runbooks/restaurer-donnees.md`.
