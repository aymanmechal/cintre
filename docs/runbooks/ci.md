# CI

Workflow `.github/workflows/ci.yml`, lancé à chaque push et pull request vers `main`. Le dépôt est public : aucun secret, aucune donnée, aucun artefact publié. Le build utilise des variables Supabase factices.

Deux jobs en parallèle, Node 24 :

1. **checks** : `npm ci`, `npm run lint`, `npx tsc -b`, `npm run format:check`, Vitest (dont les tests SQL sur Postgres en mémoire, voir plus bas), `npx vite build`.
2. **e2e** : `npm ci`, Chromium de Playwright, `npm run test:e2e`.

La CI ne bloque pas le déploiement : Vercel publie chaque push sur `main`, que la CI passe ou non. Elle sert à voir tout de suite qu'un push a cassé quelque chose.

## Tests de la base

Lancés par Vitest, sur une vraie base Postgres en mémoire (`@electric-sql/pglite`), sans réseau :

- `src/test/migrations.test.ts` : toutes les migrations de `supabase/migrations/`, rejouées dans l'ordre sur une base neuve, donnent le même état que `supabase/schema.sql` (colonnes, contraintes, index, règles d'accès, droits, fonctions, déclencheurs, bucket). Une migration oubliée dans `schema.sql`, ou l'inverse, fait échouer le test.
- `src/test/synchroV2Sql.test.ts` : migration des données vers les lignes et reprise de ce qu'écrit une ancienne version.
- La fusion et la synchro côté app : `src/features/sync/utils/*.test.ts` (`mergeRecords`, `rowSync`, `syncRecords`, copies).

Ce que Supabase fournit (rôles, `auth.uid()`, schéma `storage`) est simulé dans `src/test/supabaseStubs.ts`.

## Playwright

Trois serveurs de dev, lancés par `playwright.config.ts` :

- port 4173, sans Supabase : la plupart des tests ;
- port 4174, avec un faux Supabase : `sharing-vote.spec.ts` ;
- port 4175, avec `VITE_SHOW_ALL_FEATURES=true` : pages cachées en V1 (`compatibility.spec.ts`, `suitcase.spec.ts`). Quand une page entre dans `V1_FEATURES`, retirer son test de `HIDDEN_PAGES_SPEC`.

39 tests, environ 40 s en local.
