# Décisions

Les décisions de la refonte (stack, git, docs, DA) sont dans `PLAN.md`. Ici : les choix déjà visibles dans le code, et ce qu'ils impliquent.

## Données

- **L'appareil d'abord.** Les données vivent dans `localStorage` et IndexedDB. Sans variables Supabase, l'app s'ouvre sans compte et reste 100 % locale : c'est le mode des tests Vitest (`getSupabase()` rend `null` dans `src/test/setup.ts`) et Playwright (variables vides dans `playwright.config.ts`).
- **Compte obligatoire en ligne.** Avec Supabase configuré, `AuthGate` affiche l'écran de bienvenue tant qu'on n'est pas connecté. Seule la page `/partage/:id` reste publique (`AppGate`).
- **Un bloc JSON par compte**, au format de la sauvegarde. Simple, mais sans fusion. Historique de 90 jours dans `user_data_history` depuis le lot 1. Remplacement prévu au lot 5.
- **Photos à part** : IndexedDB sur l'appareil, bucket privé `photos` en ligne. Les identifiants de photo ne changent jamais, d'où une synchro par simple comparaison de listes.

## Fonctions visibles

- `src/shared/constants/features.ts` liste les fonctions de la V1 (`V1_FEATURES`). `isFeatureVisible` masque les autres : lien retiré, route renvoyée vers l'accueil (`FeatureRoute`). Le code reste en place.
- `VITE_SHOW_ALL_FEATURES=true` montre tout. Vitest le fixe dans `vite.config.ts`, donc les tests couvrent aussi les fonctions masquées.
- `SHOW_AVAILABILITY = false` (`entities/piece/constants/wardrobe.ts`) coupe l'affichage de la disponibilité. La donnée reste. 9 tests sont ignorés à cause de ça.

## Code

- Une feature = un dossier, rangé en sous-dossiers par rôle (`pages`, `components`, `hooks`, `utils`…). Un dossier par composant, avec son CSS Module.
- Contextes en 5 fichiers : `XContext.ts`, `XProvider.tsx`, `xReducer.ts`, `createXActions.ts`, `useX.ts`.
- Logique dans les hooks et `utils/`, composants pour l'affichage. Choix en enums, libellés en `Record<Enum, string>`. Presque aucun commentaire.
- Pas de bibliothèque d'état ni de composants. Lint : oxlint. Format : Prettier.
- Couches `app → features → entities → shared` depuis le lot 4. `entities` ne reçoit que les données partagées par plusieurs features (pièce, tenue, port). Le reste du code des pièces et des tenues reste dans ses features.
- Pages chargées à la demande (`React.lazy`), sauf l'accueil.
- Les liens entre features sont vérifiés par un test Vitest et non par le lint : les imports sont relatifs (`../../outfits/…`), une règle de lint par feature serait longue et fragile.

## Services

- **Hébergement : Vercel** (`cintre-app.vercel.app`), déploiement à chaque push sur `main`. Le site GitHub Pages est coupé. Restes de Pages : script `build:pages`, `scripts/createSpaFallback.mjs`, variable `VITE_BASE_PATH`.
- **IA : Gemini derrière deux fonctions Supabase** (`recognize`, `stylist`). La clé `GEMINI_API_KEY` reste côté serveur.
- **Détourage dans le navigateur** : `@imgly/background-removal` (licence AGPL), chargé seulement au premier détourage.
- **Météo : Open-Meteo**, appelé seulement après le choix d'un lieu. Icônes des boutiques : service de favicons de Google. Recadrage d'une image distante : relais `wsrv.nl` si le lien direct est bloqué.
