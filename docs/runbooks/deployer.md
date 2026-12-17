# Déployer

## L'app (Vercel)

Pousser sur `main` publie en production sur `https://cintre-app.vercel.app`. Il n'y a pas de branche de préproduction. La CI (`docs/runbooks/ci.md`) tourne après le push et ne bloque pas Vercel : vérifier en local avant.

1. Vérifier en local, tout au vert :
   - `npm run lint` (0 erreur, 0 avertissement)
   - `npx tsc -b`
   - `npm run format:check`
   - `npx vitest run --reporter=dot`
   - `npm run build`
2. Commit sur `main`, puis `git push`.
3. Regarder la CI (onglet Actions du dépôt).
4. Vérifier le déploiement : ouvrir le site, ou chercher dans le JS en ligne (`/assets/index-*.js`) un texte du changement.

Réglages Vercel (pas dans le dépôt, à vérifier dans la console) :

- Variables : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Elles sont bien prises : le JS en ligne contient l'adresse Supabase.
- `VITE_SHOW_ALL_FEATURES` ne doit pas être mis en production. Il ne l'est pas : le JS en ligne n'applique que la liste V1.
- `vercel.json` renvoie toutes les adresses vers `index.html` (routes côté navigateur).

## Les anciennes versions restent ouvertes

Le service worker (gabarit `src/app/sw.js`, voir `docs/architecture/performance.md`) charge la page par le réseau d'abord (le cache ne sert que hors ligne), et les fichiers JS ont un nom unique par version : un rechargement suffit pour avoir la nouvelle version. Mais une app jamais rechargée (écran d'accueil de l'iPhone, onglet resté ouvert) garde l'ancien code en mémoire. Après un changement du format des données, demander de fermer l'app de force et de recharger les onglets. Chaque build a son propre cache : celui de la version précédente est effacé tout seul.

## La base et les fonctions (Supabase)

On passe par la Supabase CLI sans l'installer : `npx -y supabase@latest`. Elle lit le jeton de `npx supabase login` dans `%USERPROFILE%\.supabase\access-token` : garder `HOME` = `C:/Users/ayman`. Elle demande `--yes` quand la sortie n'est pas un terminal.

- Base : migrations de `supabase/migrations/`, voir `docs/backend/supabase.md`. Copier les définitions touchées avant.
- Fonctions :

  ```sh
  npx -y supabase@latest functions deploy recognize stylist --remote=pdurljcnffavtqvgtqdj --use-api --yes
  ```

  `--use-api` évite Docker. `verify_jwt` reste actif (réglage par défaut). Secret : `GEMINI_API_KEY` (`npx -y supabase@latest secrets list --remote=pdurljcnffavtqvgtqdj`).

- Ordre : base d'abord, puis fonctions, puis l'app. Au lot 6, la base et les fonctions sont passées avant l'app : jusqu'à la fusion de `lot6`, l'app en ligne ne peut plus voter, et « Remplir avec la photo » échoue hors connexion.
