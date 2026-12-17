# Performance

Mesures du lot 8 (17 décembre 2026), build de production avec des variables Supabase factices. Tailles de Vite : brut, puis gzip.

## Avant / après

| Fichier                          | Avant (`b457724`)    | Après                             |
| -------------------------------- | -------------------- | --------------------------------- |
| JS principal (`index-*.js`)      | 606,5 kB (176,8 kB)  | 392,0 kB (121,8 kB)               |
| supabase-js (`dist-*.js`)        | dans le JS principal | 214,4 kB (55,2 kB), chargé à part |
| CSS principal (`index-*.css`)    | 25,0 kB (5,8 kB)     | inchangé                          |
| Polices (latin, seules chargées) | 107 kB               | inchangé                          |

Repères : 459 kB avant la refonte, 312,5 kB sans Supabase et 529,6 kB avec après le lot 4. Les lots 7 (icônes Phosphor) et 5 (synchro ligne par ligne) ont ajouté environ 77 kB.

## Ce qui a changé

- **supabase-js chargé à part.** `src/shared/supabase/supabaseClient.ts` n'exporte plus le client mais `getSupabase()`, qui charge la bibliothèque au premier appel. L'app démarre sans elle : le JS principal perd un tiers.
- Ce qu'on gagne vraiment : le navigateur lit et exécute 35 % de JS en moins avant le premier affichage, et la page de vote partagée s'ouvre plus vite. Avec un compte, supabase-js est quand même chargé au démarrage (pour lire la session) : le volume total téléchargé ne baisse pas, il est en deux fichiers. Aux visites suivantes, tout vient du cache du service worker.

## Ce qui pèse encore dans le JS principal

Lu dans le build (taille avant minification, par paquet) :

- `react-dom` : environ 60 %. Incompressible.
- `react-router` : environ 10 %.
- `@phosphor-icons/react` : 46 icônes dans le JS principal. Chaque icône contient 6 graisses ; l'app en utilise 4 (normale, `bold`, `fill`, `duotone`). Depuis le 18/12/2026, `thin` et `light` sont retirées au build (voir plus bas). Les imports sont déjà nommés, donc seules les icônes utilisées sont gardées.
- Le code de l'app : synchro, météo, accueil, compte, entités. Les autres pages sont déjà chargées à la demande (lot 4).

## Icônes : graisses retirées (18/12/2026)

Le plugin `phosphorWeights` de `vite.config.ts` retire les graisses `thin` et `light` de chaque icône Phosphor au build. Aucune n'est utilisée dans l'app. Si une icône était demandée dans une graisse retirée, elle ne s'afficherait pas : il faut alors retirer cette graisse de `UNUSED_ICON_WEIGHTS`. Si une mise à jour de Phosphor change le format de ses fichiers, le build s'arrête avec un message.

Mesure (build de production, variables Supabase factices) :

| Fichier                                            | Avant (`79e7d1c`)   | Après               |
| -------------------------------------------------- | ------------------- | ------------------- |
| JS principal (`index-*.js`)                        | 392,5 kB (122,0 kB) | 372,7 kB (116,0 kB) |
| Tout le JS de l'app, sans supabase-js ni détourage | 738,3 kB            | 670,8 kB            |
| Idem, gzip (mesuré à part, niveau 9)               | 244,8 kB            | 223,2 kB            |

Rendu vérifié : 15 captures (accueil, garde-robe, tenues, Moi, calendrier ; téléphone clair, ordinateur clair, téléphone sombre) identiques octet pour octet avant et après.

On ne retire pas plus : les icônes passent de composant en composant (menus, listes, états vides), donc on ne peut pas savoir sans risque quelles graisses chaque icône utilise.

## Déjà à la demande

- Moteur de détourage : `@imgly/background-removal` (82 kB), `ort.*.js` (2 × 390 kB) et le wasm de 23,9 Mo. Chargés seulement quand on détoure une photo. Les modèles viennent du CDN d'IMG.LY.
- Polices : variables, en local, `font-display: swap`, découpées par `unicode-range` : le français ne charge que les fichiers « latin ».

## Service worker

Gabarit `src/app/sw.js`. Au build, le plugin `serviceWorker` de `vite.config.ts` écrit `dist/sw.js` avec :

- la liste des fichiers de `assets/` (110 fichiers, environ 1,2 Mo brut), sans le moteur de détourage ;
- une version tirée de leurs noms. Chaque déploiement a donc son propre cache (`cintre-<version>`).

Fonctionnement :

- **Installation** : met en cache la page et tous les fichiers de la liste. Un fichier déjà en cache dans la version précédente est repris, pas retéléchargé. L'app marche hors ligne dès la première visite.
- **Activation** : efface les caches des versions précédentes. Avant, le cache `cintre-v1` gardait les fichiers de toutes les versions, sans fin.
- **Page** : réseau d'abord, cache hors ligne (inchangé).
- **Fichiers de `assets/`** : le nom change avec le contenu, donc le cache suffit, sans requête. Un fichier absent du serveur revient en page HTML (réécriture de `vercel.json`) : il n'est pas mis en cache.
- **Icônes et manifeste** : cache, mis à jour en arrière-plan (inchangé).

Une app restée ouverte qui demande une page d'une ancienne version se recharge une fois (`vite:preloadError`, `src/app/main.tsx`).

## Refaire la mesure

`VITE_SUPABASE_URL=https://x.supabase.co VITE_SUPABASE_ANON_KEY=x npx vite build`, puis lire les lignes `index-*.js` et `dist-*.js`. Pour savoir ce qui pèse, ajouter le temps d'un build un petit plugin qui lit `chunk.modules` dans `generateBundle` (taille par module).
