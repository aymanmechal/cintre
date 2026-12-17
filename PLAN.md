# Plan de refonte

Plan validé par Ayman. L'avancement est dans `CURRENT.md`.

## Objectif

Remettre Cintré au propre de bout en bout : données sûres, architecture nette, backend durci, interface à la DA « Ay » en clair et en sombre, documentation courte et découpée. Les 22 features sont gardées.

## Décisions prises

- **Stack gardée :** React 19, TypeScript, Vite, CSS Modules, Supabase. Pas de Tailwind, pas de bibliothèque d'état en plus.
- **Git :** une seule branche, `main`, petits commits. Pousser déploie en production : ne pousser qu'avec lint, types, tests et build au vert. Ne pas demander confirmation à Ayman pour les commits et les pushs.
- **Docs :** `AGENTS.md` de moins de 200 lignes, avec seulement ce que le code ne dit pas, et un `CLAUDE.md` d'une ligne qui l'importe. Le reste dans `docs/`, un fichier court par périmètre.
- **DA :** skill `ma-da` (dossier `Projets/ma-da`), plus le skill `impeccable` pour l'audit. Maquette `maquette/cintre-ay.html` validée par Ayman le 17/12/2026.
- **Base :** accès par la source de base de données de l'app. Depuis le 17/12/2026, Ayman laisse carte blanche : écriture autorisée, toujours avec une copie de la ligne avant et l'historique `user_data_history`.
- **Liberté sur les features :** proposer des ajouts ou des changements est permis.

## Lots

| Lot                     | Contenu                                                                                                                                             | Dépend de   | État                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------- |
| 0. Dépôt unique         | Un seul dépôt, ancien archivé                                                                                                                       | rien        | fait                                    |
| 1. Sécurité des données | Copies avant écrasement, session perdue sans effacement, recherche des tenues en base, historique cloud                                             | source DB   | fait                                    |
| 2. Cartographie et docs | Carte du projet, `AGENTS.md`, `docs/`, README exact                                                                                                 | lot 0       | fait                                    |
| 3. Maquette Ay          | 7 écrans (accueil, garde-robe, fiche pièce, ajout, tenues et composeur, calendrier, Moi), téléphone et ordinateur, clair et sombre, un fichier HTML | rien        | fait                                    |
| 4. Architecture front   | Couches `app → features → entities → shared`, cycles cassés, règles vérifiées par le lint, pages chargées à la demande, code mort retiré            | lot 2       | fait                                    |
| 5. Synchro v2           | Une ligne par pièce, tenue et port, suppression douce, corbeille des tenues, migration de l'ancien bloc JSON                                        | lots 1 et 4 | fait (branche `lot5`, données à migrer) |
| 6. Backend              | Migrations versionnées, règles d'accès revues, votes limités, fonctions Gemini réservées aux comptes connectés avec quota, `.env.example`           | source DB   | fait                                    |
| 7. Interface Ay         | Jetons Ay, icônes Phosphor à la place des emoji, audit des 22 features, contraste AA, 390 à 1440 px                                                 | lots 3 et 4 | fait                                    |
| 8. Performance et CI    | Poids du bundle avant/après, GitHub Actions, tests de synchro et de migration                                                                       | lots 4 à 7  | à faire                                 |

Ordre : 1, puis 2 et 3 en parallèle, puis 4, puis 5 et 6, puis 7, puis 8.

## Problèmes connus à traiter

- **Fonctions Gemini** (`supabase/functions`) : appelables sans compte ni quota ; `recognize` ignore le type « vestes ». (Lot 6)
- **Votes de partage :** `look_votes` accepte des insertions anonymes illimitées. (Lot 6)
- **Pas de CI** ni de `.env.example`. (Lots 6 et 8)

## Cartographie

[Floorplan](https://github.com/haydenschmitty/floorplan) est un plugin Claude Code / Codex. Ses scripts sont du Node sans dépendance : essayer de les lancer à la main, sinon produire la carte nous-mêmes dans `docs/architecture/`.

## Arborescence visée pour les docs

```
AGENTS.md   CLAUDE.md   CURRENT.md   PLAN.md   README.md
docs/
├── architecture/   vue d'ensemble, modèle de données, synchro, décisions
├── features/       un fichier court par périmètre
├── backend/        Supabase, fonctions, sécurité
├── design/         application de la DA Ay
└── runbooks/       déployer, restaurer des données
```

## Idées optionnelles

Hors lots, à proposer à Ayman le moment venu : import de plusieurs photos d'un coup avec reconnaissance, premier lancement guidé, écran « État de mes données ».
