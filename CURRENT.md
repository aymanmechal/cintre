# État courant

Dernière mise à jour : 17 décembre 2026, fin du lot 1 côté code. Le plan complet est dans `PLAN.md`.

## Où on en est

- **Lot 0, dépôt unique : fait.** Ce dépôt (`aymanmechal/cintre`, ex `cintre-app`) est le seul actif. L'ancien dépôt est archivé sous `aymanmechal/cintre-archive`, son site GitHub Pages est coupé. Une seule branche : `main`.
- **Lot 1, sécurité des données : partie appareil en ligne, reconstruction en attente de l'accord d'Ayman.**
- **Lot 2, docs : fait** (voir plus bas).
- **Lot 3, maquette : faite, choix de DA à valider par Ayman.**
- **Lots 4 à 8 : pas commencés.** Le lot 7 (interface) attend la validation de la maquette.

## Lot 1 : ce qui est fait

En production depuis le 17 décembre 2026 (commit `5d868ab`, déploiement Vercel vérifié : le code des copies est dans le JS en ligne). Avant le push : lint 0 erreur, types OK, Prettier OK, Vitest 835 verts et 9 ignorés, build OK.

- Avant qu'une version en ligne remplace les données de l'appareil, ce qui disparaîtrait est copié dans `localStorage` (`cintre.snapshots`, 8 copies max, rangées par compte).
- La page Mon compte affiche « Données mises de côté » avec un bouton Récupérer, qui ajoute ce qui manque sans rien enlever.
- Une session perdue toute seule ne vide plus l'appareil. Seul le bouton « Me déconnecter » le fait, et les copies restent.
- Code : `src/features/sync/` (`utils/snapshots.ts`, `utils/snapshotStore.ts`, `hooks/useSnapshotRecovery.ts`, `components/SnapshotRecovery/`, `hooks/useCloudSync.ts`) et `src/features/auth/context/authReducer.ts` (`hasSignedOut`).

## Lot 2 : ce qui est fait

- `AGENTS.md` (règles et pièges, ce que le code ne dit pas) et `CLAUDE.md` qui l'importe.
- `README.md` réécrit : compte Supabase, Vercel, variables d'environnement réelles, fonctions visibles en V1.
- `docs/` : `architecture/` (couches, liens entre features, modèle de données, synchro, décisions), `features/` (6 fichiers), `backend/` (Supabase, fonctions Gemini, sécurité), `design/`, `runbooks/` (déployer, restaurer des données). `docs/FONCTIONS.md` supprimé, le juste est repris dans `docs/features/`.
- Carte des liens entre features tirée de `scan.mjs` de Floorplan, lancé à la main hors du dépôt. Les étapes suivantes de Floorplan demandent un fichier écrit par une IA : pas utilisées.
- Base relue en lecture seule : règles d'accès, tables, `get_shared_look` et bucket identiques à `supabase/schema.sql`. Aucun déclencheur. Bucket `photos` sans limite de taille ni de type.
- Trouvé : les copies « Données mises de côté » ne gardent pas les photos, et `usePurgeOrphanPhotos` efface du téléphone les photos qu'aucune pièce n'utilise. Elles restent dans le bucket et reviennent à la récupération si elles y ont été envoyées.
- À vérifier par Ayman : réglages Vercel (variables, déploiement auto), déploiement des fonctions Supabase et `verify_jwt`, sauvegardes Supabase (Database > Backups).

## Lot 3 : ce qui est fait

`maquette/cintre-ay.html` (détail dans `docs/design/README.md`). L'interface réelle n'est pas touchée. Choix à valider par Ayman :

1. Navigation : barre latérale sur ordinateur ; onglets en bas sur téléphone (Accueil, Garde-robe, Tenues, Calendrier, Moi) et « Ajouter » en haut. Le catalogue passe dans Moi.
2. Garde-robe : une seule grille (ajout récent) avec une pastille du type sur chaque carte, au lieu du regroupement par type. Nouveau sous-titre : « Tout ce que tu as, et tout ce qui te fait envie. » (l'actuel parle encore du rangement).
3. Accueil : la bande défilante des types est remplacée par des chips « Par type » ; la tenue météo devient le bloc principal.
4. Fiche pièce : une page de lecture (photo, infos, coût par port, tenues) avec « Modifier », au lieu d'ouvrir directement le formulaire.
5. Tenues : étoiles visibles sur la carte. Moi : listes au lieu de tuiles, pastille « Connecté ».
6. Calendrier : points sur téléphone, noms des tenues sur ordinateur.
7. Polices en local, teintes dérivées des jetons Ay sans en modifier aucun, textes d'exemple écrits pour la maquette.

## Pourquoi la garde-robe s'est vidée

Cause la plus probable, vérifiée dans le code mais pas datée :

- Jusqu'au 29 octobre (commit `2fd60a9`, « rangement retiré »), une pièce n'était lue que si elle avait un `location` valide. Depuis, la nouvelle version ne l'écrit plus, et elle le retire de toutes les pièces à leur prochain envoi.
- Une page ouverte avant le 29 octobre et jamais rechargée (app sur l'écran d'accueil de l'iPhone, ou onglet resté ouvert) garde l'ancien code. Quand elle relit le cloud, elle écarte toutes les pièces sans `location`, donc toutes, puis renvoie une garde-robe vide. Les tenues et le calendrier passent, car leur format n'a pas changé. C'est exactement l'état trouvé : 0 pièce, 0 corbeille, 0 archive, 9 tenues, 9 jours.
- Preuve : test lancé sur le code d'avant `2fd60a9` : une pièce écrite par la version actuelle donne `wardrobe: 0, trash: 0, outfits: 1`.
- Date : après le 13 novembre (les tenues n°8 et n°9, créées sur l'iPhone les 11 et 13 novembre, utilisent des pièces qui existaient encore). Sessions actives ensuite : app iPhone (15 et 24 novembre), Safari iPhone (20 novembre, 17 décembre), Chrome Windows (15 décembre). Sans historique, impossible de dire laquelle.
- Le défaut de fond reste : `parseWardrobe` écarte sans bruit ce qu'il ne comprend pas, puis la liste réduite est renvoyée en ligne.

## Reconstruction proposée (rien d'écrit en base)

- Les 17 pièces citées par les tenues correspondent chacune à une photo envoyée 1 à 3 s après leur création (identifiant = `-Date.now()`).
- 23 des 28 photos sont encore dans l'IndexedDB de Chrome sur ce PC (profil Default), identiques octet pour octet à celles du cloud. Les 5 autres (4 JPEG et `6c25694c`) ne sont qu'en ligne : sans doute d'anciennes versions de photos remplacées par une version détourée.
- Brouillon : 24 pièces (17 avec leur identifiant d'origine, donc les 9 tenues redeviennent complètes ; 6 maillots du Barça ajoutés le 4 novembre ; 1 pièce « Photos à trier » qui porte les 3 JPEG jamais vus). Noms, types et couleurs lus sur les photos. Chaque pièce garde aussi `location: "armoire"` pour qu'une ancienne version encore ouverte ne la rejette pas. Le brouillon passe `parseBackup` (24 pièces, 9 tenues, 9 jours).
- Fichiers hors dépôt, dans `%LOCALAPPDATA%\Temp\cintre-recup\` : `planche.png` (les 23 photos), `pieces-proposees.md`, `user_data-ayman-2026-12-17.json` (copie de la ligne actuelle, pour revenir en arrière), `user_data-ayman-propose.json` (contenu à écrire), `cintre-reconstruction-2026-12-17.json` (même chose au format sauvegarde, avec les photos).
- Écriture : un seul `UPDATE public.user_data` sur le compte `e5358cdd…`, avec la copie actuelle gardée pour revenir en arrière. Les appareils récupèrent les pièces et téléchargent les photos à l'ouverture. L'import de sauvegarde de l'app est masqué en V1 (`AppFeature.Backup`), donc il ne sert pas ici sans changer le code.
- Avant d'écrire : fermer de force l'app Cintré de l'écran d'accueil de l'iPhone et les vieux onglets, pour que chaque appareil charge la version en ligne.

## Lot 1 : ce qui reste

1. **Accord d'Ayman sur la reconstruction**, puis écriture et vérification sur un appareil.
2. **Lecture tolérante (proposé).** Ne plus écarter une pièce pour un champ inconnu ou manquant, et ne jamais renvoyer en ligne une liste dont on a écarté des pièces. Code seulement, sans écriture en base.
3. **Historique côté cloud.** Garder les versions précédentes de `user_data` avant chaque écrasement (table d'historique + déclencheur). Demande une écriture en base, donc l'accord d'Ayman.

## Accès à la base

- Projet Supabase `pdurljcnffavtqvgtqdj`. La source `Cintre` de l'app (Postgres, lecture seule, Session pooler) se connecte et `database_describe_schema` fonctionne, mais `database_execute_query` ne rend aucune ligne : « query succeeded but activity logging failed ». Défaut de l'app, pas de la base.
- Contournement autorisé par Ayman : la chaîne de connexion est dans `C:\Users\ayman\cintre-db.txt`, hors du dépôt. Ne jamais l'afficher ni la copier. S'y connecter en Python avec `pg8000` (installé dans `%TEMP%\cintre-pg`, à réinstaller si le dossier a disparu), TLS vérifié avec le certificat d'autorité Supabase (`prod-ca-2021.crt`), et commencer par `SET default_transaction_read_only = on`. Si Ayman a supprimé le fichier, lui redemander.

## Données d'Ayman : ce que dit la base

Lu en lecture seule dans `public.user_data`, compte `e5358cdd…` (pseudo « Ayman ») :

- 9 tenues de 4 pièces, qui citent 17 pièces différentes. 9 jours de calendrier, du 26 octobre au 13 novembre 2026.
- Garde-robe vide : 0 pièce, 0 en corbeille, 0 en archives.
- 28 photos dans le bucket `photos` (du 25 octobre au 4 novembre).
- Ligne réécrite le 17 décembre 2026 à 17 h 15 UTC par Safari sur l'iPhone (session rafraîchie à la même seconde), sans changement de contenu.
- `auth.sessions` et `auth.refresh_tokens` donnent l'activité par appareil. Le journal d'audit est vide. `shared_looks` et `look_votes` sont vides.
- Supabase : vérifier si le projet a des sauvegardes (Database > Backups). Non vérifié.

## Ce qu'on savait avant

- Ayman utilisait `cintre-app.vercel.app`, avec le même compte sur plusieurs appareils.
- Trois défauts lus dans le code : le cloud stocke un seul bloc JSON sans historique et remplace tout le local dès qu'il contient une pièce ou une tenue ; une session perdue vidait l'appareil (corrigé en local) ; supprimer une tenue est définitif.

## Pièges de cette machine (Windows)

- Dans l'outil PowerShell, `npx vitest run | ...` ne rend pas la main. Lancer Vitest via Python (`subprocess.run(..., shell=True, stdin=subprocess.DEVNULL)`) en écrivant la sortie dans un fichier, avec `--reporter=dot`. Suite complète : environ 70 s.
- `gh` n'est pas dans le PATH : `C:\Program Files\GitHub CLI\gh.exe`, connecté au compte `aymanmechal`.
- Sortie Python en cp1252 : commencer par `sys.stdout.reconfigure(encoding='utf-8')`.
- Les tests supposent `VITE_SHOW_ALL_FEATURES=true`, fixé dans `vite.config.ts`.
- Les données locales de Chrome sont lisibles hors navigateur : `localStorage` et IndexedDB dans `%LOCALAPPDATA%\Google\Chrome\User Data\Default\`. Copier le dossier avant lecture. Lecteur LevelDB écrit pour le lot 1 : `%LOCALAPPDATA%\Temp\cintre-recup\ldb_dump.py` (dépend de `cramjam`).
- `Projets/Archives/Cintré/Cintré.txt` contient un mot de passe Supabase en clair. Ne pas l'utiliser ; Ayman doit le changer.

## Chiffres de référence

- Vitest : 129 fichiers, 833 tests verts, 9 ignorés (disponibilité masquée par `SHOW_AVAILABILITY`).
- Lint : 0 erreur, 1 avertissement connu (`ButtonVariant` dans `Button.tsx`).
- Build avant refonte : `index.js` 459 ko (144 ko gzip), `index.css` 78 ko, plus le moteur de détourage (wasm de 24 Mo, chargé à la demande).
- Playwright : pas encore lancé sur cette machine.
