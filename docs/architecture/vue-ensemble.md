# Vue d'ensemble

Carte du code au 17 décembre 2026 (commit `198ed92`). Les liens entre features viennent d'un scan Floorplan (voir en bas), sans les fichiers de test.

## Les dossiers

| Dossier         | Rôle                                                                                                                                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`      | Démarrage (`main.tsx`, `App.tsx`), contextes globaux (`AppProviders.tsx`), routes (`AppRoutes.tsx`), mise en page (`layout/`), styles.                                                                                       |
| `src/features/` | 23 dossiers, un par fonction. Sous-dossiers possibles : `pages/`, `components/`, `hooks/`, `utils/`, `constants/`, `types/`, `context/`, `api/` (appels Supabase ou réseau). Chaque feature n'a que ceux dont elle a besoin. |
| `src/shared/`   | Ce qui sert à plusieurs features : `ui/`, `pieces/` (modèle `Piece`), `photos/` (IndexedDB, recadrage, détourage), `save/`, `pwa/`, `hooks/`, `utils/`, `supabase/` (client), `constants/features.ts`, `routes.ts`.          |
| `src/test/`     | Réglages Vitest (`setup.ts`), fabriques et rendu de l'app pour les tests.                                                                                                                                                    |
| `e2e/`          | Tests Playwright.                                                                                                                                                                                                            |
| `supabase/`     | `schema.sql` (tables, bucket, règles d'accès) et deux fonctions Deno (`functions/recognize`, `functions/stylist`).                                                                                                           |
| `public/`       | `sw.js` (service worker), `manifest.webmanifest`, icônes.                                                                                                                                                                    |

Il n'y a pas d'alias d'import : tous les imports sont relatifs.

## Couches

- `app` importe les features et `shared`.
- Les features importent `shared` et d'autres features. Aucune règle de lint ne limite ces imports (lot 4).
- `shared` n'importe ni `app` ni aucune feature (vérifié : 0 import).

## Démarrage

`main.tsx` enregistre le service worker (en production seulement) puis rend `App` :

```
AppProviders : ThemeProvider > AuthProvider > WardrobeProvider > OutfitsProvider > WornLogProvider > CloudSync
  BrowserRouter
    AppGate : AuthGate partout, sauf /partage/:id
      AppRoutes : Layout (en-tête, menu, pied de page) + une page par route
```

- Cinq contextes : `theme`, `auth`, `wardrobe`, `outfits`, `calendar` (journal des tenues portées).
- `Layout` lance aussi `useSyncWornOutfits` (date de dernier port des pièces) et `usePurgeOrphanPhotos` (efface au démarrage les photos locales qu'aucune pièce n'utilise).
- Les routes sont dans `src/shared/routes.ts`. Les pages masquées en V1 passent par `FeatureRoute`, qui renvoie à l'accueil (voir `docs/features/`).

## Liens entre features

Nombre d'imports d'une feature vers une autre (code hors tests) :

| Feature         | Importe                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| `archive`       | `wardrobe` (5)                                                           |
| `auth`          | `sync` (3)                                                               |
| `backup`        | `outfits` (6), `wardrobe` (5), `calendar` (3)                            |
| `calendar`      | `wardrobe` (19), `outfits` (16), `suitcase` (1)                          |
| `compatibility` | `outfits` (7), `wardrobe` (3)                                            |
| `demo`          | `wardrobe` (5), `outfits` (3)                                            |
| `home`          | `wardrobe` (7), `outfits` (1), `demo` (1), `weather` (1)                 |
| `lookbook`      | `outfits` (8), `wardrobe` (3)                                            |
| `me`            | `wardrobe` (1)                                                           |
| `outfits`       | `wardrobe` (48), `sharing` (6)                                           |
| `piece-form`    | `wardrobe` (25), `outfits` (7), `calendar` (2), `stats` (1), `shops` (1) |
| `profile`       | `outfits` (10), `wardrobe` (4)                                           |
| `sharing`       | `outfits` (2), `auth` (1), `wardrobe` (1)                                |
| `shops`         | —                                                                        |
| `stats`         | `wardrobe` (11), `calendar` (4)                                          |
| `stylist`       | `outfits` (6), `wardrobe` (3)                                            |
| `suitcase`      | `weather` (10), `wardrobe` (8), `outfits` (3), `calendar` (1)            |
| `sync`          | `outfits` (4), `wardrobe` (4), `backup` (3), `auth` (2), `calendar` (1)  |
| `theme`         | —                                                                        |
| `trash`         | `wardrobe` (7)                                                           |
| `wardrobe`      | —                                                                        |
| `weather`       | `outfits` (9), `wardrobe` (4)                                            |
| `wrapped`       | `wardrobe` (7), `outfits` (4), `calendar` (3)                            |

`wardrobe`, `shops` et `theme` n'importent aucune autre feature. `wardrobe` sert de base à presque tout.

### Cycles

Trois paires s'importent l'une l'autre :

- `auth` ↔ `sync` : `AccountPage` et `AccountSummary` affichent l'état de la synchro et les copies ; `useCloudSync` et `useSnapshotRecovery` lisent `useAuth`.
- `calendar` ↔ `suitcase` : `useTomorrowPlan` utilise `suitcase/utils/tripDates.ts` ; `TripDays` utilise `calendar/utils/calendarMonth.ts`.
- `outfits` ↔ `sharing` : les cartes et la liste des tenues affichent les boutons de partage ; `sharing` lit le type `Outfit` et `outfitImageDraw.ts`.

Ces trois paires forment en fait une seule boucle de 8 features (`outfits`, `sharing`, `auth`, `sync`, `backup`, `calendar`, `suitcase`, `weather`). Couper les trois liens `outfits → sharing`, `auth → sync` et `calendar → suitcase` supprime toutes les boucles (calcul fait sur le scan).

`piece-form` dépend de 5 features : `wardrobe`, `outfits` (tenues d'une pièce, suppression, « Avant d'acheter »), `calendar` et `stats` (coût par port), `shops` (marque déduite d'un lien partagé).

## Refaire la carte

[Floorplan](https://github.com/haydenschmitty/floorplan) se lance à la main, sans rien installer dans le dépôt :

```bash
git clone --depth 1 https://github.com/haydenschmitty/floorplan "$TEMP/floorplan"
node "$TEMP/floorplan/skills/floorplan/scripts/scan.mjs" . --out "$TEMP/cintre-floorplan/floorplan/.cache/scan.json"
```

Le scan affiche un résumé et écrit `scan.json` (fichiers, imports résolus, hôtes appelés, fonctions Supabase). Le tableau ci-dessus en est tiré : imports entre `src/features/<nom>/`, sans les `*.test.ts(x)`. Les étapes suivantes de Floorplan (`build`, `open`) demandent un `architecture.json` écrit par une IA : elles n'ont pas été utilisées.
