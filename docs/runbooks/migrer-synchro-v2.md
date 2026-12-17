# Migrer vers la synchro v2

À faire une fois, avant de publier l'app du lot 5. Détails de la synchro : `docs/architecture/synchro.md`.

## État au 17/12/2026

- La migration de schéma `20261217210000_synchro_v2.sql` est appliquée en ligne. Elle ajoute des tables, des fonctions et le déclencheur `import_legacy_user_data`, qui n'agit que pour un compte migré. L'app en production n'est pas touchée.
- La migration des données est **faite** (17/12/2026, vers 22 h) : 5 comptes, 0 ligne ignorée, chaque pièce et tenue identique au bloc (45 éléments comparés), `user_data` inchangé. Copie juste avant : `%TEMP%\cintre-lot5\user_data-avant-migration-donnees.json`. L'app v2 est en ligne (commit `5577d7d`). Elle avait d'abord été essayée dans une transaction annulée (`BEGIN … ROLLBACK`) sur la vraie base : les 5 comptes, chaque pièce, tenue et jour identique au bloc, `user_data` inchangé, deuxième passage sans effet.
- Copie de la base avant le lot 5 : `%TEMP%\cintre-lot5\` (`user_data-avant-lot5.json`, `etat-base-avant-lot5.json`, `test-migration-annulee.json`).

## Lancer la migration des données

Avec la connexion `postgres` (voir `CURRENT.md`, « Accès à la base »), depuis le dossier du dépôt :

```sh
psql "<url postgres>" -v ON_ERROR_STOP=1 -f supabase/migrer-donnees-v2.sql
```

Le script appelle `migrate_user_data(user_id)` pour chaque ligne de `user_data` et rend le résultat par compte (`applied` = lignes créées). Il est rejouable : un compte déjà migré rend `null`. Il ne modifie pas `user_data`.

Vérifier ensuite :

```sql
select m.user_id, m.result,
       (select count(*) from public.pieces p where p.user_id = m.user_id) as pieces,
       (select count(*) from public.outfits o where o.user_id = m.user_id) as tenues,
       (select count(*) from public.worn_entries w where w.user_id = m.user_id) as jours
from public.sync_migrations m;
```

Chiffres attendus (test du 17/12/2026) : `e5358cdd…` 24 pièces, 9 tenues, 9 jours ; `9a25118a…` 9 pièces, 1 tenue ; `81fcce4c…` 2 pièces ; `d60c342d…` et `cbe99447…` rien (goûts seulement). Chaque compte a aussi une ligne `user_settings` (goûts).

Ensuite seulement : pousser l'app v2 sur `main`.

## Revenir en arrière

- App : revenir au commit d'avant le lot 5 et pousser. Le miroir `user_data` est à jour, l'ancienne app le relit.
- Reprise des anciennes versions : `drop trigger import_legacy_user_data on public.user_data;`
- Les tables du lot 5 peuvent rester. Ne jamais toucher à `user_data` ni à `user_data_history`.
