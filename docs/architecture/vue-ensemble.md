# Vue d'ensemble

Carte du code au 17 décembre 2026, après le lot 4. Les liens entre features sont comptés sur les imports, sans les fichiers de test.

## Les dossiers

| Dossier         | Rôle                                                                                                                                                                                                                                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`      | Démarrage (`main.tsx`, `App.tsx`), contextes globaux (`AppProviders.tsx`), routes (`AppRoutes.tsx`), mise en page (`layout/`), styles, gabarit du service worker (`sw.js`).                                                                                                                                                         |
| `src/features/` | 23 dossiers, un par fonction. Sous-dossiers possibles : `pages/`, `components/`, `hooks/`, `utils/`, `constants/`, `types/`, `context/`, `api/` (appels Supabase ou réseau). Chaque feature n'a que ceux dont elle a besoin.                                                                                                        |
| `src/entities/` | Les données que plusieurs features partagent : `piece` (pièces, corbeille, archive, contexte `WardrobeProvider`), `outfit` (tenues, goûts, idées de tenues, contexte `OutfitsProvider`), `worn-log` (journal des tenues portées, nombre de ports, contexte `WornLogProvider`). Mêmes sous-dossiers que les features, sans `pages/`. |
| `src/shared/`   | Ce qui ne dépend d'aucune donnée de l'app : `ui/`, `photos/` (IndexedDB, recadrage, détourage), `save/`, `pwa/`, `hooks/`, `utils/` (dont `dates.ts`), `supabase/` (client), `constants/features.ts`, `routes.ts`.                                                                                                                  |
| `src/test/`     | Réglages Vitest (`setup.ts`), fabriques, rendu de l'app pour les tests, test des liens entre features (`architecture.test.ts`).                                                                                                                                                                                                     |
| `e2e/`          | Tests Playwright.                                                                                                                                                                                                                                                                                                                   |
| `supabase/`     | `schema.sql` (tables, bucket, règles d'accès) et deux fonctions Deno (`functions/recognize`, `functions/stylist`).                                                                                                                                                                                                                  |
| `public/`       | `manifest.webmanifest`, icônes. Le service worker est écrit au build depuis `src/app/sw.js`.                                                                                                                                                                                                                                        |
| `.github/`      | CI GitHub Actions (`workflows/ci.yml`, voir `docs/runbooks/ci.md`).                                                                                                                                                                                                                                                                 |

Il n'y a pas d'alias d'import : tous les imports sont relatifs.

## Couches

`app → features → entities → shared`. Une couche n'importe que celles à sa droite.

- `app` importe tout.
- Une feature importe `entities`, `shared` et, par exception, quelques autres features (liste plus bas).
- `entities` importe `shared` et les autres entities (`outfit` importe `piece`, `worn-log` importe `outfit` et `piece`).
- `shared` n'importe rien d'autre.

Ce qui est vérifié, et par quoi :

| Règle                                                                    | Vérifiée par                                     |
| ------------------------------------------------------------------------ | ------------------------------------------------ |
| `shared` n'importe ni `app`, ni `features`, ni `entities`                | lint (`no-restricted-imports`, `.oxlintrc.json`) |
| `entities` n'importe ni `app` ni `features`                              | lint                                             |
| Une feature n'importe pas `app`                                          | lint                                             |
| Aucune boucle d'imports entre fichiers                                   | lint (`import/no-cycle`)                         |
| Une feature n'importe une autre feature que si le lien est dans la liste | Vitest, `src/test/architecture.test.ts`          |
| La liste des liens permis ne forme aucune boucle                         | Vitest, même fichier                             |

Pour ajouter un lien entre features : l'ajouter à `ALLOWED_FEATURE_LINKS` dans `architecture.test.ts` et au tableau ci-dessous. Mieux : mettre le code partagé dans `entities` ou `shared`.

## Démarrage

`main.tsx` enregistre le service worker (en production seulement) puis rend `App` :

```
AppProviders : ThemeProvider > AuthProvider > WardrobeProvider > OutfitsProvider > WornLogProvider > CloudSync
  BrowserRouter
    AppGate : AuthGate partout, sauf /partage/:id
      AppRoutes : Layout (en-tête, menu, pied de page) + une page par route
```

- Cinq contextes : `theme` et `auth` (features), `piece`, `outfit` et `worn-log` (entities).
- `Layout` lance aussi `useSyncWornOutfits` (date de dernier port des pièces) et `usePurgeOrphanPhotos` (efface au démarrage les photos locales qu'aucune pièce n'utilise).
- Les routes sont dans `src/shared/routes.ts`. Les pages masquées en V1 passent par `FeatureRoute`, qui renvoie à l'accueil (voir `docs/features/`).

## Pages chargées à la demande

Toutes les pages sauf l'accueil sont chargées à la demande (`lazyPage` dans `src/app/lazyPage.ts`, `React.lazy`). Pendant le chargement, `Suspense` affiche `PageLoading` (« Chargement… ») dans `Layout`, sous l'en-tête. La page publique `/partage/:id` a son propre `Suspense` dans `AppRoutes`.

JS principal (`npm run build`, fichier `index-*.js`) : 463,6 kB (145,8 kB gzip) avant, 312,5 kB (100,3 kB gzip) après. CSS principal : 79,0 kB avant, 16,5 kB après.

Dans Vitest, `src/test/setup.ts` remplace `lazyPage` : toutes les pages sont chargées avant les tests, et le premier rendu de l'app est complet comme avant. Le vrai chargement à la demande est couvert par Playwright.

## Liens entre features

Nombre d'imports (code hors tests) :

| Feature         | Entities                                     | Autres features           |
| --------------- | -------------------------------------------- | ------------------------- |
| `archive`       | `piece` (5)                                  | —                         |
| `auth`          | —                                            | —                         |
| `backup`        | `outfit` (6), `piece` (4), `worn-log` (3)    | —                         |
| `calendar`      | `worn-log` (16), `piece` (14), `outfit` (13) | —                         |
| `compatibility` | `outfit` (7), `piece` (3)                    | —                         |
| `demo`          | `piece` (11), `outfit` (3)                   | —                         |
| `home`          | `piece` (9), `outfit` (1)                    | `demo` (1), `weather` (1) |
| `lookbook`      | `outfit` (7), `piece` (3)                    | `outfits` (1)             |
| `me`            | `piece` (1)                                  | —                         |
| `outfits`       | `outfit` (101), `piece` (42)                 | `sharing` (6)             |
| `piece-form`    | `piece` (60), `outfit` (7), `worn-log` (4)   | `shops` (1)               |
| `profile`       | `outfit` (10), `piece` (7)                   | —                         |
| `sharing`       | `outfit` (2), `piece` (1)                    | `auth` (1)                |
| `shops`         | —                                            | —                         |
| `stats`         | `piece` (10), `worn-log` (5)                 | —                         |
| `stylist`       | `piece` (6), `outfit` (3)                    | `outfits` (3)             |
| `suitcase`      | `piece` (7), `outfit` (3)                    | `weather` (10)            |
| `sync`          | `outfit` (4), `piece` (4), `worn-log` (1)    | `backup` (3), `auth` (2)  |
| `theme`         | —                                            | —                         |
| `trash`         | `piece` (7)                                  | —                         |
| `wardrobe`      | `piece` (60)                                 | —                         |
| `weather`       | `outfit` (7), `piece` (6)                    | `outfits` (2)             |
| `wrapped`       | `piece` (10), `outfit` (4), `worn-log` (3)   | —                         |

Les liens permis entre features, et pourquoi :

- `home` → `demo`, `weather` : l'accueil affiche la carte du mode démo et la tenue météo.
- `lookbook`, `stylist`, `weather` → `outfits` : réutilisent la carte d'idée de tenue, le bouton d'image et `useKeepOutfitIdea`.
- `outfits` → `sharing` : les cartes et la liste des tenues affichent les boutons de partage. `sharing` n'importe plus `outfits` (le type `Outfit` et le dessin d'image sont dans `entities/outfit`) : il n'y a plus de boucle.
- `piece-form` → `shops` : marque déduite d'un lien partagé.
- `sharing` → `auth` : partager demande un compte (`useCanShare`).
- `suitcase` → `weather` : prévisions du voyage.
- `sync` → `auth`, `backup` : la synchro suit le compte et envoie le format de la sauvegarde.

`wardrobe`, `calendar`, `auth` et la plupart des features n'importent aucune autre feature.

### Boucles cassées au lot 4

Avant, trois paires s'importaient l'une l'autre et formaient une boucle de 8 features :

- `auth` ↔ `sync` : `AccountPage` et `AccountSummary` reçoivent l'état de la synchro et les copies en props (`syncStatus`, `snapshotRecovery`), données par `AppRoutes` (`SyncStatusText`, `SnapshotRecovery`).
- `calendar` ↔ `suitcase` : `addDays`, `toIsoDate` et les fonctions de dates communes sont dans `src/shared/utils/dates.ts`.
- `outfits` ↔ `sharing` : le modèle des tenues est passé dans `entities/outfit`, `sharing` le lit là.

`piece-form` dépendait de 5 features. Il ne dépend plus que de `shops` : pièces, tenues d'une pièce et nombre de ports viennent de `entities`.

## Refaire la carte

[Floorplan](https://github.com/haydenschmitty/floorplan) se lance à la main, sans rien installer dans le dépôt :

```bash
git clone --depth 1 https://github.com/haydenschmitty/floorplan "$TEMP/floorplan"
node "$TEMP/floorplan/skills/floorplan/scripts/scan.mjs" . --out "$TEMP/cintre-floorplan/floorplan/.cache/scan.json"
```

Le scan affiche un résumé et écrit `scan.json` (fichiers, imports résolus, hôtes appelés, fonctions Supabase). La première carte (lot 2) en était tirée. Au lot 4, le tableau a été refait en lisant les imports. Si un lien entre features change, `architecture.test.ts` échoue et montre la nouvelle liste. Les étapes suivantes de Floorplan (`build`, `open`) demandent un `architecture.json` écrit par une IA : elles n'ont pas été utilisées.
