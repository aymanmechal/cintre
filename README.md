# Cintré

Cintré est une garde-robe numérique pensée pour le téléphone. On y range ce qu'on possède, on note ce qui fait envie, on compose des tenues, on note ce qu'on porte et on repère les pièces oubliées.

Application en ligne : https://cintre-app.vercel.app

## Comment ça marche

- En ligne, il faut un compte (e-mail, mot de passe, pseudo). Le compte sert à synchroniser ses appareils.
- Les données vivent d'abord sur l'appareil : `localStorage` pour les pièces, tenues et calendrier, IndexedDB pour les photos.
- La synchro et les comptes passent par Supabase : un bloc JSON par compte et un bucket privé pour les photos.
- Deux fonctions Supabase appellent Gemini : remplir une fiche à partir d'une photo, et le styliste (masqué pour l'instant).
- Sans Supabase configuré (en local, dans les tests), l'app s'ouvre sans compte et tout reste sur l'appareil.

## Fonctions visibles (V1)

La liste est dans `src/shared/constants/features.ts`.

- **Garde-robe** : pièces « Je l'ai » ou « Envie », recherche, filtres, tri, sélection multiple, corbeille (30 jours) et archives (vendue ou donnée).
- **Fiche d'une pièce** : photos (une principale et 3 autres), recadrage, détourage, remplissage à partir de la photo, coût par port, tenues qui l'utilisent, « Avant d'acheter » pour une envie.
- **Tenues** : composeur, idées de tenues à partir d'une ou plusieurs pièces, idées autour d'une couleur, comparaison, export en image, partage par lien avec votes.
- **Calendrier** : tenue portée un jour passé, tenue prévue un jour futur, carte « demain ».
- **Accueil** : tenue selon la météo (Open-Meteo, après choix d'un lieu) et pièces à ressortir.
- **Moi** : mon style, mes chiffres (dépenses, coût par port, budget du mois), mon bilan, mon lookbook, mon compte.
- **Catalogue** : 18 boutiques qui ouvrent le site de l'enseigne.
- **App installable (PWA)**, mode clair et sombre.

Masquées pour l'instant, mais présentes dans le code : valise, associations, styliste, sauvegarde JSON, mode démo.

## Installation

Prérequis : Node.js 22.12 ou plus récent, npm.

```bash
npm install
npm run dev
```

L'app est servie sur http://localhost:5173.

| Commande               | Rôle                                      |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Serveur de développement                  |
| `npm run build`        | Vérification des types puis build         |
| `npm run preview`      | Prévisualisation du build                 |
| `npm run lint`         | Linter (oxlint)                           |
| `npm run format:check` | Vérification du formatage (Prettier)      |
| `npm run check`        | Lint + formatage + types + tests          |
| `npm test`             | Tests unitaires et d'intégration (Vitest) |
| `npm run test:e2e`     | Tests de bout en bout (Playwright)        |

Pour les tests de bout en bout, la première fois : `npx playwright install chromium`.

## Variables d'environnement

À mettre dans `.env.local` (ignoré par git). Toutes sont facultatives.

| Variable                 | Rôle                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`      | Adresse du projet Supabase. Sans elle (ou sans la clé), pas de compte ni de synchro.   |
| `VITE_SUPABASE_ANON_KEY` | Clé publique (anon) du projet Supabase.                                                |
| `VITE_SHOW_ALL_FEATURES` | `true` pour montrer les fonctions masquées. Déjà fixée à `true` pour Vitest.           |
| `VITE_BASE_PATH`         | Chemin de base du build (`/` par défaut). Servait à l'ancien hébergement GitHub Pages. |

Côté Supabase, les fonctions lisent le secret `GEMINI_API_KEY`.

## Déploiement

Chaque push sur `main` est publié en production par Vercel. Lancer lint, types, tests et build en local avant de pousser. La CI GitHub Actions refait ces vérifications et les tests Playwright à chaque push, sans bloquer Vercel. Détail dans `docs/runbooks/deployer.md` et `docs/runbooks/ci.md`.

## Documentation

- `AGENTS.md` : règles et pièges pour travailler sur le projet.
- `CURRENT.md` : où on en est. `PLAN.md` : plan de refonte.
- `docs/` : architecture, fonctions, backend, design, procédures.

## Outils d'IA

Claude (Claake Code) a été utilisé pour générer et relire le code, sous ma direction, avec explications de chaque choix pour que je puisse les justifier à l'oral.
