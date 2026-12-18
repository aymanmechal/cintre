# AGENTS.md

Guide pour les agents qui travaillent sur Cintré. Il ne contient que ce que le code ne dit pas.

- Réponds et écris en français : phrases courtes, mots courants.
- Lis d'abord `CURRENT.md` (où on en est) et `PLAN.md` (plan de refonte, lots, décisions).
- Mets `CURRENT.md` à jour à la fin de chaque étape. Garde ce fichier sous 200 lignes.

## Où trouver quoi

| Sujet                                    | Fichier                               |
| ---------------------------------------- | ------------------------------------- |
| Dossiers, couches, liens entre features  | `docs/architecture/vue-ensemble.md`   |
| Clés `localStorage`, types, format cloud | `docs/architecture/modele-donnees.md` |
| Synchro avec Supabase et ses limites     | `docs/architecture/synchro.md`        |
| Choix déjà faits dans le code            | `docs/architecture/decisions.md`      |
| Une fonction de l'app                    | `docs/features/*.md`                  |
| Tables, bucket, fonctions, sécurité      | `docs/backend/`                       |
| DA et maquette                           | `docs/design/README.md`               |
| Poids du JS, service worker              | `docs/architecture/performance.md`    |
| Déployer, CI, restaurer des données      | `docs/runbooks/`                      |

## Commandes

```bash
npm install
npm run dev              # http://localhost:5173
npm run lint             # oxlint, 0 avertissement
npx tsc -b               # types
npm run format:check     # Prettier ; npx prettier --write <fichiers> pour corriger
npx vitest run --reporter=dot   # environ 70 s
npm run build
npm run test:e2e         # Playwright ; la première fois : npx playwright install chromium
```

- `npm run check` enchaîne lint, format, types et Vitest (sans build).
- Sans `.env.local`, l'app tourne sans Supabase : pas de compte, pas de synchro, tout reste local. Pour tester le compte, copier `.env.example` en `.env.local` (ignoré par git) et le remplir. Ne jamais commiter de clé.
- `VITE_SHOW_ALL_FEATURES=true` montre les fonctions masquées en V1. Vitest le fixe déjà dans `vite.config.ts`.
- Playwright lance trois serveurs : 4173 sans Supabase, 4174 avec un faux Supabase (`sharing-vote.spec.ts`), 4175 avec toutes les fonctions (pages cachées en V1). Voir `docs/runbooks/ci.md`.
- Supabase n'est pas dans le JS principal : passer par `getSupabase()` (`src/shared/supabase/supabaseClient.ts`), jamais par un import direct de `@supabase/supabase-js` hors type.
- `build:pages`, `scripts/createSpaFallback.mjs` et `VITE_BASE_PATH` servaient à GitHub Pages, qui est coupé.

## Pièges de Windows (machine d'Ayman)

- Git Bash : `C:\Program Files\Git\bin\bash.exe`. Node : `C:\Program Files\nodejs`.
- Lancer `npm` et `npx` avec `< /dev/null` et la sortie dans un fichier. Sinon la commande peut ne jamais rendre la main (surtout `npx vitest run | ...` dans PowerShell).
- `gh` n'est pas dans le PATH : `C:\Program Files\GitHub CLI\gh.exe`, connecté au compte `aymanmechal`.
- Python écrit en cp1252 par défaut : commencer par `sys.stdout.reconfigure(encoding='utf-8')`.
- Écrire les accents tels quels en UTF-8, pas de `\uXXXX`. Fins de ligne LF (Prettier).
- `git grep` ne voit que les fichiers suivis : faire `git add` avant de chercher dans un nouveau fichier.
- Serveur Vite resté ouvert : `netstat -ano | findstr :PORT` puis `taskkill /PID <pid> /T /F`.

## Git et production

- Une seule branche : `main`. CI GitHub Actions sur chaque push (`docs/runbooks/ci.md`) ; elle ne bloque pas Vercel.
- **Pousser sur `main` publie en production** sur Vercel (`cintre-app.vercel.app`), l'app qu'Ayman utilise.
- Pousser seulement si lint, types, Prettier, Vitest et build sont au vert. Détail : `docs/runbooks/deployer.md`.
- Petits commits. Messages au format `type(portée): texte court`, en français sans accents (`feat`, `fix`, `docs`, `test`, `style`, `chore`).
- Pas besoin de demander à Ayman avant un commit ou un push (décision de `PLAN.md`).

## Base de données (Supabase)

- Ayman laisse carte blanche (17/12/2026) : lecture et écriture permises. Avant d'écrire, garder une copie de ce qui change et vérifier après. Lire avec `SET default_transaction_read_only = on`.
- Accès : voir `CURRENT.md`, section « Accès à la base ». La chaîne de connexion est dans `C:\Users\ayman\cintre-db.txt`, hors dépôt. Ne jamais l'afficher, la copier ni la commiter.
- `Projets/Archives/Cintré/Cintré.txt` contient un ancien mot de passe en clair : ne pas l'utiliser, ne pas l'afficher.
- Tout changement de base passe par une migration dans `supabase/migrations/`, poussée avec `npx -y supabase@latest db push --remote=pdurljcnffavtqvgtqdj` (mode d'emploi : `docs/backend/supabase.md`). Reporter le changement dans `supabase/schema.sql`, qui garde l'état complet.
- Fonctions Gemini : réservées aux comptes connectés, avec un quota par jour (`docs/backend/fonctions.md`). Déploiement : `docs/runbooks/deployer.md`.
- Une copie de la base, des comptes et des photos est faite deux fois par jour dans le dépôt privé `cintre-sauvegardes` (`docs/runbooks/sauvegarder.md`). `cintre` est public : jamais de données ni de secret dans ses artefacts ou workflows.
- Avant toute écriture dans `user_data`, garder quand même une copie de la ligne (l'historique `user_data_history` ne garde que 90 jours).

## Règles pour ne pas perdre de données

La garde-robe d'Ayman a été vidée entre mi-novembre et mi-décembre 2026 (détail dans `CURRENT.md`). D'où ces règles :

- Ne jamais rendre un champ obligatoire à la lecture, ni retirer un champ qu'une ancienne version exige, sans plan de migration. De vieilles versions restent ouvertes des semaines (app de l'écran d'accueil de l'iPhone).
- Une lecture qui écarte des éléments ne doit pas renvoyer la liste réduite en ligne.
- Tout changement de la synchro (`src/features/sync/`) ou du format (`parseWardrobe`, `parseOutfits`, `parseBackupValue`) demande des tests sur des données anciennes.
- Pour tester sur les vraies données, lire, jamais écrire.
- Synchro v2 (lot 5) : les lignes `pieces`, `outfits`, `worn_entries`, `user_settings` font foi. Jamais de `delete` : poser `deleted_at`. `user_data` reste écrit en miroir pour les anciennes versions ; ne pas retirer le miroir ni le déclencheur `import_legacy_user_data` tant que `legacy_writes` bouge.
- Une migration SQL se teste dans `src/test/synchroV2Sql.test.ts` (Postgres en mémoire, `pglite`), puis dans une transaction annulée sur la vraie base.

## Couches (vérifiées par le lint et Vitest)

- `app → features → entities → shared`. Détail dans `docs/architecture/vue-ensemble.md`.
- `shared` n'importe ni `app`, ni une feature, ni `entities`. `entities` n'importe ni `app` ni une feature. Une feature n'importe pas `app`. Pas de boucle d'imports. Le lint le vérifie (`.oxlintrc.json`).
- Une feature n'importe une autre feature que si le lien est dans `ALLOWED_FEATURE_LINKS` (`src/test/architecture.test.ts`). Avant d'en ajouter un, se demander si le code va plutôt dans `entities` (données partagées : pièce, tenue, port) ou `shared`.
- Nouvelle page : la déclarer avec `lazyPage` dans `src/app/AppRoutes.tsx` (chargée à la demande). Seul l'accueil est chargé tout de suite.

## Règles de code non vérifiées par le lint

- Dans une feature ou une entity, ranger le code dans les sous-dossiers habituels (`pages`, `components`, `hooks`, `utils`, `constants`, `types`, `context`, `api` pour les appels réseau). Un dossier par composant, avec son CSS Module.
- Choix en enums, libellés en `Record<Enum, string>`. Logique dans les hooks et `utils`. Pas de commentaire qui répète le code.
- Tests à côté du code : `*.test.ts` pour la logique, `*.integration.test.tsx` pour une page. Le client Supabase est mocké à `null` dans `src/test/setup.ts`, qui charge aussi toutes les pages avant les tests (pas d'attente du chargement à la demande).
- Masquer une fonction en V1 : `src/shared/constants/features.ts`, pas de suppression de code.
- Interface : suivre la DA Ay (skill `ma-da`), voir `docs/design/README.md`.
