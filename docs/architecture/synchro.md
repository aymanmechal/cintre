# Synchro

Code : `src/features/sync/`. Lancée par `<CloudSync />` dans `AppProviders`. Elle ne tourne que si Supabase est configuré et qu'un compte est connecté. Depuis le lot 5 (synchro v2), une ligne par élément. Plan et choix : `synchro-v2.md`.

## Ce qui est synchronisé

Une ligne par élément, dans quatre tables (détail : `modele-donnees.md`) :

- `pieces` : garde-robe (`list = active`), corbeille (`trash`) et archives (`archive`) ;
- `outfits` : tenues (`active`) et corbeille des tenues (`trash`) ;
- `worn_entries` : jours portés ou prévus ;
- `user_settings` : goûts sur les idées (`id = tastes`).

`data` garde l'élément au format de l'app (celui de `localStorage`). Aucune ligne n'est effacée : une suppression pose `deleted_at`. Les photos vont à part dans le bucket `photos`.

L'app continue de lire et d'écrire en local (mêmes clés). `cintre.sync` garde, pour le compte connecté, l'empreinte de chaque ligne vue à la dernière synchro (`shadow`) et l'heure des changements locaux pas encore envoyés (`pending`).

## Une synchro (`rowSync.ts`)

Lancée à la connexion, au retour sur l'app (onglet visible ou fenêtre active) et 1,5 s après un changement local (`SYNC_DELAY_MS`), goûts compris (`subscribeToTastes`). Une seule à la fois.

1. Première synchro du compte sur l'appareil : appel de `migrate_my_user_data()` (copie de l'ancien bloc, sans effet si c'est fait).
2. Lecture de toutes les lignes du compte, supprimées comprises (par pages de 1000).
3. Fusion ligne par ligne (`mergeRecords.ts`) :
   - rien n'a changé ici depuis la dernière synchro : la version en ligne s'applique, suppression comprise ;
   - changé ici seulement : la version locale est envoyée ;
   - changé des deux côtés : le dernier écrit gagne (heure du changement local contre `updated_at`, posé par la base).
4. Envoi : `upsert` par paquets de 500 ; une suppression pose `deleted_at`.
5. Si le contenu local a changé pendant les échanges, rien n'est appliqué et la synchro est relancée. Sinon le résultat remplace le local et `cintre.sync` est mis à jour.
6. Miroir pour les anciennes versions : le bloc `user_data` est réécrit à partir des lignes (voir plus bas), seulement s'il a changé.
7. Photos (`photoSync.ts`) : l'app envoie celles qui manquent en ligne et télécharge celles qui manquent ici. Elle ne supprime jamais rien dans le bucket.

Ordre des listes : les éléments déjà sur l'appareil gardent leur place ; un élément nouveau arrive en fin de liste (garde-robe, calendrier) ou en tête (tenues, corbeilles, archives), comme dans l'app.

## Protections

- **Première synchro d'un appareil** : si le compte a des lignes, elles remplacent le local ; sinon le local est envoyé. Un autre compte ouvert sur l'appareil ne reçoit donc pas les données d'ici.
- **Appareil vide** (0 pièce, 0 tenue, 0 jour) : il n'envoie jamais de suppression.
- **Ligne illisible** par l'app : ni affichée, ni supprimée, ni écrasée.
- **Copies** : avant qu'une synchro fasse disparaître des pièces, tenues ou jours, une copie du local est gardée dans `cintre.snapshots` (8 au plus, par compte). Page Mon compte, « Données mises de côté » : Récupérer ajoute ce qui manque sans rien enlever.
- **Déconnexion** : seul « Me déconnecter » vide l'appareil et `cintre.sync`, et seulement si la dernière synchro a réussi. Une session perdue toute seule ne vide rien. Les copies restent.

## Anciennes versions encore ouvertes

Une version d'avant le lot 5 ne connaît que le bloc `user_data`.

- **Miroir** : après chaque synchro, la v2 réécrit le bloc complet à partir des lignes telles qu'en ligne, avec `location: "armoire"` sur chaque pièce (sinon une version d'avant le 29/10/2026 la rejette) et la marque `syncVersion: 2`. Les tenues en corbeille n'y sont pas.
- **Reprise** : le déclencheur `import_legacy_user_data` repère un bloc écrit sans la marque, pour un compte migré. Il compare l'ancien et le nouveau bloc : un élément ajouté devient une ligne ; un élément modifié met à jour sa ligne seulement si elle n'a pas changé depuis ; un élément retiré est ignoré. Une erreur ne bloque jamais l'écriture du bloc.
- Chaque écriture reprise est notée dans `legacy_writes` (`applied`, `ignored`). Le bloc remplacé reste 90 jours dans `user_data_history`.

Une ancienne version ne peut donc ni effacer ni écraser les lignes. Ce qu'elle ajoute arrive dans la v2 ; ce qu'elle retire ou modifie en conflit est ignoré, mais reste lisible dans `user_data_history`.

## Limites connues

- Le dernier écrit gagne par ligne. L'heure d'un changement local est corrigée par l'heure du serveur, lue dans l'en-tête `Date` des réponses de Supabase (`shared/supabase/serverClock.ts`, en mémoire seulement). Sous 2 s d'écart, plus le temps de l'aller-retour, l'heure de l'appareil est gardée. Un changement fait avant toute réponse du serveur (app ouverte hors ligne) garde l'heure de l'appareil.
- Entre la lecture et l'écriture du miroir, une écriture d'une ancienne version peut être recouverte dans le bloc. Elle est déjà dans les lignes (reprise) et revient au miroir suivant.
- Les copies ne contiennent pas les photos. Au démarrage suivant, `usePurgeOrphanPhotos` efface du téléphone les photos qu'aucune pièce n'utilise. Elles restent dans le bucket.
- Fin de la transition, quand `legacy_writes` ne bouge plus : arrêter le miroir et retirer le déclencheur.
