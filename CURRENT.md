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

1. **Vérifier puis pousser, en priorité.** Après la dernière retouche, seuls le lint, les types et les tests de `sync`, `auth` et `shared/utils` ont tourné (67 tests verts). Relancer la suite complète et `npm run build`, puis pousser. Pousser `main` déploie en production sur Vercel (`cintre-app.vercel.app`). Tant que ce n'est pas en ligne, ouvrir l'app sur un appareil y efface la garde-robe locale (voir plus bas).
2. **Reconstruire la garde-robe d'Ayman.** La recherche en base est faite, résultat dans la section suivante. Reste à retrouver les pièces : appareil qui les aurait encore en local, sinon reconstruction à partir des 28 photos en ligne.
3. **Historique côté cloud.** Garder les versions précédentes de `user_data` avant chaque écrasement (table d'historique + déclencheur). Demande une écriture en base, donc l'accord d'Ayman.

## Accès à la base

- Projet Supabase `pdurljcnffavtqvgtqdj`. La source `Cintre` de l'app (Postgres, lecture seule, Session pooler) se connecte et `database_describe_schema` fonctionne, mais `database_execute_query` ne rend aucune ligne : « query succeeded but activity logging failed ». Défaut de l'app, pas de la base.
- Contournement autorisé par Ayman : la chaîne de connexion est dans `C:\Users\ayman\cintre-db.txt`, hors du dépôt. Ne jamais l'afficher ni la copier. S'y connecter en Python avec `pg8000` (installé dans `%TEMP%\cintre-pg`, à réinstaller si le dossier a disparu), TLS vérifié avec le certificat d'autorité Supabase (`prod-ca-2021.crt`), et commencer par `SET default_transaction_read_only = on`. Si Ayman a supprimé le fichier, lui redemander.

## Données d'Ayman : ce que dit la base

Lu en lecture seule dans `public.user_data`, compte `e5358cdd…` (pseudo « Ayman ») :

- **Les tenues ne sont pas perdues : 9 tenues en ligne**, de 4 pièces chacune, qui citent 17 pièces différentes. 9 jours de calendrier, du 26 octobre au 13 novembre 2026.
- **C'est la garde-robe qui est vide : 0 pièce**, 0 en corbeille, 0 en archives. Les tenues pointent donc vers des pièces qui n'existent plus, ce qui les rend vides à l'écran.
- **28 photos** du compte sont toujours dans le bucket `photos` (du 25 octobre au 4 novembre).
- La ligne a été réécrite le 17 décembre 2026 à 17 h 15 UTC, sans doute par une simple ouverture de l'app. La date où la garde-robe s'est vidée est inconnue : il n'y a aucun historique.
- La cause n'est pas établie. À vérifier dans le code : `parseWardrobe` (`wardrobe/utils/wardrobeStorage.ts`) écarte sans bruit toute pièce qui ne passe pas sa validation, puis la liste réduite est réenregistrée et envoyée en ligne.

Conséquences :

- La version en production remplace le local par le contenu en ligne dès que celui-ci contient une tenue. Tout appareil qui a encore les pièces les perd à l'ouverture. Avec le lot 1 en ligne, elles seraient mises de côté.
- Piste de reconstruction : les identifiants de pièce sont des `-Date.now()` et les photos ont une date de création, donc on peut tenter d'apparier pièces et photos par horodatage, puis redemander nom, type et couleur à la fonction `recognize`. Non testé.
- Supabase : vérifier si le projet a des sauvegardes (Database > Backups). Non vérifié.

## Ce qu'on savait avant

- Ayman utilisait `cintre-app.vercel.app`, avec le même compte sur plusieurs appareils.
- Trois défauts lus dans le code : le cloud stocke un seul bloc JSON sans historique et remplace tout le local dès qu'il contient une pièce ou une tenue ; une session perdue vidait l'appareil (corrigé en local) ; supprimer une tenue est définitif.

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
