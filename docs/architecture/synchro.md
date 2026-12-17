# Synchro

Code : `src/features/sync/`. Lancée par `<CloudSync />` dans `AppProviders`. Elle ne tourne que si Supabase est configuré et qu'un compte est connecté.

## Ce qui est synchronisé

Un seul bloc JSON par compte dans `user_data.content` : pièces, corbeille, archives, tenues, calendrier et goûts (format de sauvegarde, voir `modele-donnees.md`). Les photos vont à part dans le bucket `photos`.

## Les moments de synchro

1. **Connexion** (`pullOrUploadContent`). L'app lit le bloc en ligne.
   - Pas de bloc lisible : l'appareil envoie le sien.
   - Bloc vide (0 pièce et 0 tenue) et appareil non vide : l'appareil envoie le sien aussi.
   - Sinon le bloc en ligne **remplace** tout le local.
2. **Chaque changement local** : 1,5 s après le dernier changement (`SYNC_DELAY_MS`), l'app envoie tout le bloc (`upsert`), puis les photos qui manquent en ligne.
3. **Retour sur l'app** (onglet visible ou fenêtre active) : l'app compare `updated_at` à la dernière version connue. S'il a changé, le bloc en ligne remplace le local.

Photos (`photoSync.ts`) : pour chaque photo citée par une pièce, l'app envoie celle qui manque en ligne et télécharge celle qui manque sur l'appareil. Elle ne supprime jamais rien dans le bucket.

## Protections (lot 1)

- Avant que le bloc en ligne remplace le local, si des pièces, tenues ou jours disparaîtraient, une copie du local est gardée dans `cintre.snapshots` (8 au plus, rangées par compte).
- Page Mon compte, « Données mises de côté » : le bouton Récupérer ajoute ce qui manque (pièces, tenues, jours) sans rien enlever. Une tenue qui a les mêmes pièces qu'une tenue existante n'est pas rajoutée.
- Une session perdue toute seule ne vide plus l'appareil. Seul le bouton « Me déconnecter » le vide, et seulement si la dernière synchro a réussi. Les copies restent.

## Limites connues

- Le dernier qui écrit gagne. Il n'y a ni fusion ni contrôle de version avant l'envoi : un vieil onglet peut écraser le travail d'un autre appareil.
- Historique en ligne depuis le 17/12/2026 : chaque version remplacée de `user_data` est gardée 90 jours dans `user_data_history` (déclencheur `keep_user_data_history`, lisible seulement par le tableau de bord et la connexion `postgres`).
- `parseWardrobe` ne rejette plus qu'une pièce sans `id` numérique ; les autres champs manquants prennent une valeur par défaut.
- Chaque pièce envoyée garde `location: "armoire"` (`LEGACY_STORAGE_LOCATION`), pour qu'une version d'avant le 29/10/2026 encore ouverte ne la rejette pas. À retirer au lot 5.
- Les copies ne contiennent pas les photos. Au démarrage suivant, `usePurgeOrphanPhotos` efface du téléphone les photos qu'aucune pièce n'utilise. Elles restent dans le bucket, puisque l'app n'y supprime rien.
- Supprimer une tenue est définitif (pas de corbeille des tenues).

La refonte (une ligne par pièce, tenue et port, suppression douce) est le lot 5 de `PLAN.md`.
