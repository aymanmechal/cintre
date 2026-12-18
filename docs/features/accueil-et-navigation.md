# Accueil, navigation et réglages

Dossiers : `home`, `me`, `shops`, `demo`, `theme`, plus `src/app/layout/` et `src/shared/pwa/`.

| Route        | Page        | V1  |
| ------------ | ----------- | --- |
| `/`          | `HomePage`  | oui |
| `/catalogue` | `ShopsPage` | oui |
| `/moi`       | `MePage`    | oui |

## Ce que ça fait

- En-tête : logo, menu principal (Ma garde-robe, Mes tenues, Calendrier, Catalogue, Moi), bouton thème, bouton Ajouter. Pied de page : indicateur d'enregistrement.
- Accueil : carte météo, chiffres rapides, pièces « À ressortir cette semaine ». La carte du mode démo est masquée en V1 (`Demo`). Les chiffres sont cachés tant qu'il n'y a ni pièce ni tenue.
- Premiers pas (`home/components/FirstSteps`), sous le titre de l'accueil : ajouter une pièce, composer une tenue (2 pièces au moins), noter un jour dans le calendrier. Chaque étape se coche seule d'après les données (`home/utils/firstSteps.ts`), corbeille et archives comprises, sans la démo. Le bloc disparaît quand les 3 sont faites, ou pour de bon sur l'appareil avec « Masquer » (`cintre.firstSteps`).
- Page Moi : liens vers Mon style, Mes chiffres, Mon bilan, Mon lookbook (et Associations, Styliste, Valise quand ils sont visibles), puis Mon compte, Archives, Corbeille (et Sauvegarde). Bouton d'installation de l'app quand le navigateur le permet. Liens dans `me/constants/meLinks.ts`.
- Catalogue (`shops`) : 18 boutiques qui ouvrent le site de l'enseigne. Icônes par le service de favicons de Google, lettre en secours.
- Démo (`demo`, masquée) : 9 pièces fictives (id négatifs) et des tenues `demo-outfit-*`, retirables en un clic.
- Thème clair ou sombre (`theme`), gardé dans `cintre.theme`.
- iPhone : `viewport-fit=cover` dans `index.html`, donc les zones sûres (`env(safe-area-inset-*)`) comptent. Les onglets du bas, l'en-tête, le pied de page et `Layout` en tiennent compte. `scroll-padding` (`app/styles/base.css`) garde un champ amené à l'écran hors de l'en-tête et des onglets. Une fenêtre `ConfirmDialog` ouverte bloque le défilement de la page (écran tactile).
- PWA : `public/manifest.webmanifest` et le service worker (gabarit `src/app/sw.js`, écrit au build), enregistré en production seulement. Chaque build a son propre cache. Détail : `docs/architecture/performance.md`.

## Fonctions visibles en V1

`src/shared/constants/features.ts` : Catalogue, Garde-robe, Tenues, Calendrier, Chiffres, Bilan, Lookbook, Profil de style, Compte, Moi. Masquées : Valise, Associations, Styliste, Sauvegarde, Démo. Voir `docs/architecture/decisions.md`.
