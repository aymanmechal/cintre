# État courant

Dernière mise à jour : fin de la première session de refonte. Le plan complet est dans `PLAN.md`.

## Où on en est

- **Lot 0, dépôt unique : fait.** Ce dépôt (`aymanmechal/cintre`, ex `cintre-app`) est le seul actif. L'ancien dépôt est archivé sous `aymanmechal/cintre-archive`, son site GitHub Pages est coupé. Une seule branche : `main`.
- **Lot 1, sécurité des données : partie appareil faite, partie base en attente.**
- **Lots 2 à 8 : pas commencés.** `AGENTS.md`, `docs/` et la maquette n'existent pas encore.

## Lot 1 : ce qui est fait

Commité en local, **pas poussé**.

- Avant qu'une version en ligne remplace les données de l'appareil, ce qui disparaîtrait est copié dans `localStorage` (`cintre.snapshots`, 8 copies max, rangées par compte).
- La page Mon compte affiche « Données mises de côté » avec un bouton Récupérer, qui ajoute ce qui manque sans rien enlever.
- Une session perdue toute seule ne vide plus l'appareil. Seul le bouton « Me déconnecter » le fait, et les copies restent.
- Code : `src/features/sync/` (`utils/snapshots.ts`, `utils/snapshotStore.ts`, `hooks/useSnapshotRecovery.ts`, `components/SnapshotRecovery/`, `hooks/useCloudSync.ts`) et `src/features/auth/context/authReducer.ts` (`hasSignedOut`).

## Lot 1 : ce qui reste

1. **Vérifier avant de pousser.** Après la dernière retouche, seuls le lint, les types et les tests de `sync`, `auth` et `shared/utils` ont tourné (67 tests verts). Relancer la suite complète et `npm run build`, puis pousser. Pousser `main` déploie en production sur Vercel (`cintre-app.vercel.app`).
2. **Chercher les tenues perdues en base.** La source `Cintre` (Postgres, lecture seule, projet Supabase `pdurljcnffavtqvgtqdj`, connexion Session pooler) est connectée et `database_describe_schema` fonctionne. En revanche `database_execute_query` ne renvoie aucun résultat : « query succeeded but activity logging failed: unable to save database activity » (défaut de l'app, vu deux fois de suite). Les tenues n'ont donc pas encore été comptées. Dès que les requêtes rendent leurs lignes, lire `public.user_data` (une ligne par compte, colonne `content` en JSON) et regarder si `content.outfits` contient encore des tenues. Solution de repli : Ayman lance la requête dans l'éditeur SQL de Supabase.
3. **Historique côté cloud.** Garder les versions précédentes de `user_data` avant chaque écrasement (table d'historique + déclencheur). Dépend aussi de la source.

## Tenues perdues : ce qu'on sait

- Ayman utilisait `cintre-app.vercel.app`, avec le même compte sur plusieurs appareils.
- La cause exacte n'est pas établie. Trois défauts lus dans le code peuvent l'expliquer : le cloud stocke un seul bloc JSON sans historique et remplace tout le local dès qu'il contient une pièce ; une session perdue vidait l'appareil ; supprimer une tenue est définitif.
- Une fois le lot 1 en production, ouvrir l'app sur un appareil pas rouvert depuis peut faire remonter les tenues dans « Données mises de côté ».

## Pièges de cette machine (Windows)

- Dans l'outil PowerShell, `npx vitest run | ...` ne rend pas la main. Lancer Vitest via Python (`subprocess.run(..., shell=True, stdin=subprocess.DEVNULL)`) en écrivant la sortie dans un fichier, avec `--reporter=dot`. Suite complète : environ 70 s.
- `gh` n'est pas dans le PATH : `C:\Program Files\GitHub CLI\gh.exe`, connecté au compte `aymanmechal`.
- Sortie Python en cp1252 : commencer par `sys.stdout.reconfigure(encoding='utf-8')`.
- Les tests supposent `VITE_SHOW_ALL_FEATURES=true`, fixé dans `vite.config.ts`.
- `Projets/Archives/Cintré/Cintré.txt` contient un mot de passe Supabase en clair. Ne pas l'utiliser ; Ayman doit le changer.

## Chiffres de référence

- Vitest : 129 fichiers, 833 tests verts, 9 ignorés (disponibilité masquée par `SHOW_AVAILABILITY`).
- Lint : 0 erreur, 1 avertissement connu (`ButtonVariant` dans `Button.tsx`).
- Build avant refonte : `index.js` 459 ko (144 ko gzip), `index.css` 78 ko, plus le moteur de détourage (wasm de 24 Mo, chargé à la demande).
- Playwright : pas encore lancé sur cette machine.
