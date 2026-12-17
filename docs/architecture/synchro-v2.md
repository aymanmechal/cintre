# Synchro v2 : plan (lot 5)

Plan écrit avant le code. Ce qui est fait est décrit dans `synchro.md`.

## Ce qui change

Aujourd'hui, toute la garde-robe d'un compte est un seul bloc JSON (`user_data.content`). Le dernier appareil qui écrit remplace tout. La v2 range chaque élément dans sa ligne :

| Table           | Une ligne par                      | `list`                         | `data`                                                                                               |
| --------------- | ---------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `pieces`        | pièce (`id` = `piece.id` en texte) | `active`, `trash` ou `archive` | l'élément du bloc tel quel : `WardrobeItem`, `{ item, deletedOn }` ou `{ item, reason, archivedOn }` |
| `outfits`       | tenue                              | `active` ou `trash` (nouveau)  | `Outfit`, ou `{ outfit, deletedOn }` dans la corbeille                                               |
| `worn_entries`  | port (jour porté ou prévu)         | `active`                       | `WornEntry`                                                                                          |
| `user_settings` | réglage (`id` = `tastes`)          | `active`                       | les goûts 👍/👎                                                                                      |

Colonnes communes : `user_id`, `id` (texte), `list`, `data` (jsonb), `deleted_at`, `created_at`, `updated_at`. Clé : `(user_id, id)`. `updated_at` est posé par la base (déclencheur), jamais par l'appareil.

- **Suppression douce** : aucune ligne n'est jamais effacée. Retirer un port, vider une corbeille ou purger après 30 jours pose `deleted_at`. On peut tout retrouver en SQL.
- **Corbeille des tenues** : supprimer une tenue la met dans la corbeille (`list = trash`) pendant 30 jours, comme les pièces. La page Corbeille montre les deux.
- **Règles d'accès** : chaque compte lit, crée et modifie ses lignes. Pas de suppression par l'API, rien pour `anon`.

## Sens de la synchro

Les données restent dans `localStorage` (mêmes clés), l'app continue de lire et d'écrire en local. En plus, chaque appareil garde `cintre.sync` : pour chaque ligne, une empreinte de la dernière version connue en ligne, et l'heure de chaque changement local pas encore envoyé.

Une synchro = lire toutes les lignes du compte, fusionner ligne par ligne, envoyer ce qui a changé ici. Elle a lieu à la connexion, au retour sur l'app et 1,5 s après un changement local.

Fusion d'une ligne :

1. Rien n'a changé ici depuis la dernière synchro : la version en ligne s'applique (même une suppression).
2. Changé ici, pas en ligne : la version locale est envoyée.
3. Changé des deux côtés : le dernier écrit gagne (heure du changement local contre `updated_at` en ligne).

Garde-fous :

- Première synchro d'un appareil (pas d'empreintes pour ce compte) : si le compte a des lignes, elles gagnent et le contenu local est remplacé (copie gardée avant). Si le compte n'a aucune ligne, le contenu local est envoyé. Comme avant : un autre compte ouvert sur l'appareil ne reçoit pas les données d'ici.
- Appareil vide (0 pièce, 0 tenue, 0 port) : jamais de suppression envoyée.
- Une ligne illisible par l'app n'est ni affichée ni supprimée.
- Avant d'appliquer une fusion qui fait disparaître des éléments, la copie `cintre.snapshots` du lot 1 est gardée.
- « Me déconnecter » vide l'appareil et `cintre.sync`. Une session perdue ne vide rien.

## Migration de l'ancien bloc

Fonction SQL `migrate_user_data(user_id)`, idempotente : elle copie chaque élément du bloc dans sa ligne s'il n'y en a pas déjà une, sans rien modifier ni supprimer, puis note le compte dans `sync_migrations`. Les éléments passent tels quels (`location`, champs manquants compris). Elle est lancée une fois pour les 5 comptes (`docs/runbooks/migrer-synchro-v2.md`) ; l'app v2 l'appelle aussi pour son compte à la première synchro (`migrate_my_user_data()`), sans effet si c'est déjà fait. `user_data` n'est jamais modifié par la migration.

## Anciennes versions encore ouvertes

Choix : la v2 est la seule source, et elle garde `user_data` à jour en miroir pendant la transition.

- Après chaque synchro, la v2 réécrit le bloc complet dans `user_data`, avec `location: "armoire"` et une marque `syncVersion: 2`. Une ancienne version voit donc les données à jour.
- Une ancienne version n'écrit que dans `user_data`. Elle ne touche jamais aux lignes : elle ne peut ni effacer ni écraser les données de la v2.
- Ce qu'elle écrit n'est pas perdu : un déclencheur sur `user_data` repère un bloc sans la marque (donc écrit par une ancienne version) et reprend ses changements dans les lignes. Il compare l'ancien bloc et le nouveau :
  - élément ajouté : nouvelle ligne ;
  - élément modifié : la ligne est mise à jour seulement si elle n'a pas changé depuis (sinon la v2 garde sa version) ;
  - élément retiré : ignoré (c'est exactement ce qu'a fait la version qui a vidé la garde-robe).
- Chaque écriture d'une ancienne version est notée dans `legacy_writes` (repris, ignorés). Le bloc remplacé reste 90 jours dans `user_data_history`.

Pourquoi pas « ignorer l'ancien bloc » : une ancienne version verrait des données figées et ses ajouts resteraient hors de la v2. Pourquoi pas une fusion côté app : seule la base connaît à coup sûr l'ancien et le nouveau bloc d'une même écriture.

Fin de la transition (plus tard, quand plus aucune ancienne version n'écrit, voir `legacy_writes`) : arrêter le miroir et retirer le déclencheur.

## Retour arrière

- Rien n'est supprimé : `user_data` reste écrit en miroir. Revenir au code d'avant le lot 5 (revert puis push) suffit : l'ancienne app relit le bloc, qui est à jour.
- Les nouvelles tables peuvent rester ; les vider ou les retirer n'est pas nécessaire.
- Pour couper la reprise des anciennes versions : `drop trigger import_legacy_user_data on public.user_data`.
