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

## Limites

- Les copies ne sont que sur ce PC : OneDrive n'est pas actif. Copier de temps en temps le dossier ailleurs (clé USB, autre cloud).
- Les comptes (`auth.users`) ne sont pas copiés. Si le projet Supabase était perdu, il faudrait recréer les comptes avec les mêmes identifiants pour relier les données.
- Le schéma n'est pas dans la copie : il est dans `supabase/migrations/`.

## Pourquoi pas GitHub Actions

Le dépôt `aymanmechal/cintre` est public : un artefact y serait téléchargeable par tout compte GitHub. Deux options si on veut une copie hors du PC :

- un dépôt privé à part (par exemple `cintre-sauvegardes`) avec un workflow planifié, un rôle Postgres en lecture seule et sa chaîne de connexion dans les secrets de ce dépôt ;
- ou passer `cintre` en privé (Vercel l'accepte), puis y mettre ce workflow.

Restaurer depuis une copie : `docs/runbooks/restaurer-donnees.md`.
