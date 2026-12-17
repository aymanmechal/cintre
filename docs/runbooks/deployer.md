# Déployer

## L'app (Vercel)

Pousser sur `main` publie en production sur `https://cintre-app.vercel.app`. Il n'y a ni CI ni branche de préproduction.

1. Vérifier en local, tout au vert :
   - `npm run lint` (0 erreur ; 1 avertissement connu sur `ButtonVariant`)
   - `npx tsc -b`
   - `npm run format:check`
   - `npx vitest run --reporter=dot`
   - `npm run build`
2. Commit sur `main`, puis `git push`.
3. Vérifier le déploiement : ouvrir le site, ou chercher dans le JS en ligne (`/assets/index-*.js`) un texte du changement.

Réglages Vercel (pas dans le dépôt, à vérifier dans la console) :

- Variables : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Elles sont bien prises : le JS en ligne contient l'adresse Supabase.
- `VITE_SHOW_ALL_FEATURES` ne doit pas être mis en production. Il ne l'est pas : le JS en ligne n'applique que la liste V1.
- `vercel.json` renvoie toutes les adresses vers `index.html` (routes côté navigateur).

## Les anciennes versions restent ouvertes

Le service worker (`public/sw.js`) charge la page par le réseau d'abord (le cache ne sert que hors ligne), et les fichiers JS ont un nom unique par version : un rechargement suffit pour avoir la nouvelle version. Mais une app jamais rechargée (écran d'accueil de l'iPhone, onglet resté ouvert) garde l'ancien code en mémoire. Après un changement du format des données, demander de fermer l'app de force et de recharger les onglets. Changer `CACHE_NAME` force une purge du cache.

## La base et les fonctions (Supabase)

- Schéma : `supabase/schema.sql`, à rejouer dans l'éditeur SQL de Supabase. C'est une écriture en base : accord d'Ayman obligatoire.
- Fonctions : `supabase functions deploy recognize` et `stylist` avec la Supabase CLI (pas installée ici), secret `GEMINI_API_KEY`. Méthode réelle et réglage `verify_jwt` non vérifiés.
