# État courant

Dernière mise à jour : 18 décembre 2026, lots 1 à 8 faits et en production. Le plan complet est dans `PLAN.md`.

## 18/12 : trois nouvelles fonctions

Proposées dans `PLAN.md` (idées optionnelles), demandées par Ayman. Aucun format stocké ni synchro changés.

- **Ajouter plusieurs photos** (`/ajouter/plusieurs`, lien dans Ajouter) : 20 photos au plus, reconnaissance une par une si connecté (arrêt propre au quota), une carte par pièce, puis « Ajouter les N pièces ». Les ids des pièces créées à la suite ne se répètent plus (`createCustomPieceId`). Voir `docs/features/garde-robe.md`.
- **Premiers pas** (accueil) : 3 étapes qui se cochent seules (pièce, tenue, jour noté), « Masquer » garde `cintre.firstSteps` sur l'appareil. Invisible pour qui a déjà tout fait. Chiffres de l'accueil cachés pour un compte vide.
- **État de mes données** (`/mes-donnees`, lien dans Moi) : contenu de l'appareil, synchro (dernière réussie, changements en attente), copies mises de côté, corbeille, place utilisée, bouton pour demander un stockage persistant. Lecture seule.
- Vérifié après fusion : lint, types, Prettier, Vitest (922 verts, 9 ignorés), build (JS principal 357,0 kB, 110,2 kB gzip).

## Fin de matinée du 18/12 (en ligne)

- **Zoom iPhone** : sur écran tactile, les champs ont un texte de 16 px (`base.css`). Safari ne zoome plus. Test E2E `mobile-fields.spec.ts`.
- **Date d'achat** : la grille du formulaire a une colonne `minmax(0, 1fr)` sur téléphone. Le champ date ne déborde plus. Non reproduit sur PC (WebKit de Windows n'a pas le champ date de l'iPhone) : à confirmer par Ayman.
- **Sous-catégories** : `Piece.subtype` facultatif (`entities/piece/constants/subtypes.ts`). Pas de nouveau `PieceType`. Champ dans le formulaire et l'import de plusieurs photos, puces dans la garde-robe, choix groupé dans la sélection. Une ancienne version garde la pièce mais peut perdre le sous-type (voir `modele-donnees.md`).
- **Tenue météo** : froid (moyenne < 12 °C ou minimum ≤ 8 °C) ou pluie : une veste et pas de maillot, short ni sandales. Le cas d'Ayman (7 à 12 °C, pluie 100 %) est un test. Ses 6 maillots du Barça doivent recevoir le sous-type « Maillot de foot » (à faire par lui).
- La barre de sélection ne montre plus « Disponibilité » (`SHOW_AVAILABILITY`).
- **Sous-catégorie devinée** depuis le nom (`entities/piece/utils/subtypeGuess.ts`) : la météo s'en sert quand `subtype` est vide (lecture seule). Le formulaire la pré-remplit. Bouton « Ranger d'après le nom » dans la sélection.
- **Relecture iPhone** (WebKit et Chromium, 42 pièces) : zones sûres (`viewport-fit=cover`, à vérifier sur l'iPhone), page bloquée derrière un dialogue, zones à toucher de 44 px, pagination, `scroll-padding`, focus sur le premier champ en erreur. À discuter avec Ayman (captures dans `E:\AYMAN\ux-shots\a-voir`) : nom long dans Mon bilan, boutons de 30 à 37 px, « Prête » contre « encore 1 pièce », suppression de tenue sans confirmation, data URL dans « lien d'une photo », dialogue sombre peu visible, `inputmode=decimal` sur le prix.

## Matin du 18/12

- Tout le travail de la nuit est sur `main` et en ligne (commits `b8c0c43` à `cc568e1`). CI verte sur chaque push.
- **Partage** : `/partage/<id qui n'est pas un uuid>` n'appelle plus `get_shared_look` (plus d'erreur 400 dans la console). La page affiche toujours « Ce lien n'existe plus ».
- **Sauvegardes** : le dépôt est dans `E:\AYMAN\Cintre`. Plus de tâche Windows ni de copie sur le PC (choix d'Ayman) : la copie de référence est celle du dépôt privé `cintre-sauvegardes` (dernière : 18/12 à 4 h 45 UTC, verte). Ses créneaux programmés ne sont pas encore partis seuls : à surveiller (prochain : 14 h 47 UTC). `cintre-db.txt` n'est pas sur ce PC (sans doute sur l'autre) : pas d'accès direct à la base pour l'instant.

## Nuit du 17 au 18/12 (en ligne)

- **Goûts** : un changement de goût seul lance maintenant une synchro. Test d'intégration ajouté.
- **Horloge** : l'heure des changements locaux est corrigée avec l'en-tête `Date` des réponses Supabase (`src/shared/supabase/serverClock.ts`). L'écart n'est gardé que s'il dépasse 2 s, plus l'incertitude de la mesure.
- **Icônes** : les graisses Phosphor `thin` et `light` sont retirées au build. JS principal : 392,5 kB → 372,7 kB (122,0 → 116,0 kB gzip). 15 captures identiques avant et après. Détail : `docs/architecture/performance.md`.
- **npm audit** : vite 8.3.5 → 8.3.8 (faille critique du serveur de dev) et react-router 8.5.0 → 8.5.5 (2 failles hautes). `npm audit fix` montait vite en 8.4.4 : les E2E ne démarraient plus (nouveau verrou entre serveurs vite) et un test Vitest dépassait le temps. On a donc pris la dernière 8.3. Reste : zod 3 dans `@imgly/background-removal` (2 alertes hautes). Seule correction proposée : `--force`, qui revient à `@imgly/background-removal` 1.1.5. Non fait, décision d'Ayman le 18/12 : attendre une mise à jour de `@imgly`. Risque faible : zod y valide la configuration écrite par l'app, pas des données venues d'ailleurs.

## Où on en est

- **Lot 0, dépôt unique : fait.** Ce dépôt (`aymanmechal/cintre`, ex `cintre-app`) est le seul actif. L'ancien dépôt est archivé sous `aymanmechal/cintre-archive`, son site GitHub Pages est coupé. Une seule branche : `main`.
- **Lot 1, sécurité des données : fait**, garde-robe d'Ayman reconstruite.
- **Lot 2, docs : fait** (voir plus bas).
- **Lot 3, maquette : faite et validée par Ayman.**
- **Lot 4, architecture front : fait et en production** (commits `f8950d5` à `df142fd`).
- **Lot 6, backend : fait et en production** (fusionné dans `main`, branche `lot6` supprimée).
- **Lot 7, interface Ay : fait et en production** (commits `333acbe` à `db616a3`, déployé le 17/12/2026).
- **Lot 5, synchro v2 : fait et en production** (commits `b0fc3e2` à `5577d7d`). Données des 5 comptes migrées le 17/12/2026 et comparées élément par élément (`docs/runbooks/migrer-synchro-v2.md`).
- **Lot 8, performance et CI : fait et en production** (commit `7a128e1`). Premier passage de la CI vert (checks et E2E). Service worker vérifié en ligne : 111 fichiers en cache, l'app s'ouvre hors ligne.

## Lot 8 : ce qui est fait

En production depuis le 17/12/2026. Détail : `docs/architecture/performance.md` et `docs/runbooks/ci.md`.

- **Poids** : supabase-js chargé à part (`getSupabase()`). JS principal de 606,5 kB à 392,0 kB (176,8 à 121,8 kB gzip) ; supabase-js fait 214,4 kB (55,2 kB gzip) à part. Avec un compte, il est quand même chargé au démarrage : le total ne baisse pas, mais le premier affichage a 35 % de JS en moins à lire.
- **Service worker** : écrit au build depuis `src/app/sw.js`, un cache par version. Il met en cache tous les fichiers du build à l'installation (sauf le moteur de détourage) et efface les caches des anciennes versions. Avant, `cintre-v1` gardait les fichiers de toutes les versions. Vérifié dans Chromium : 111 fichiers en cache, l'app s'ouvre hors ligne.
- **CI** : `.github/workflows/ci.yml`, sur push et pull request vers `main`. Lint, types, Prettier, Vitest, build, et Playwright dans un second job. Aucun secret.
- **E2E** : 39 sur 39 verts. Les pages cachées en V1 (associations, valise) sont testées sur un troisième serveur avec toutes les fonctions. Le lien « Mes associations » est dans Moi depuis le lot 7 : test corrigé.
- **Base** : nouveau test, les migrations rejouées dans l'ordre donnent le même état que `schema.sql` (Postgres en mémoire).

## Lot 5 : ce qui est fait

En production. Plan et choix : `docs/architecture/synchro-v2.md` ; fonctionnement : `docs/architecture/synchro.md`. Copie de la base avant changement : `%TEMP%\cintre-lot5\`.

- **Base** (migration `20261217210000_synchro_v2.sql`, appliquée en ligne le 17/12/2026, ajouts seulement) : tables `pieces`, `outfits`, `worn_entries`, `user_settings` (une ligne par élément, `deleted_at`, `updated_at` posé par la base), `sync_migrations`, `legacy_writes`. Règles : chaque compte lit, crée et modifie ses lignes ; pas de suppression ; rien pour `anon`. `user_data` n'est pas modifié.
- **Migration des données** : `migrate_user_data` (rejouable), lancée par `supabase/migrer-donnees-v2.sql`, faite le 17/12/2026. Avant, essai dans une transaction annulée sur la vraie base : 5 comptes identiques au bloc, pièce par pièce et tenue par tenue (Ayman : 24 pièces, 9 tenues, 9 jours ; `9a25118a…` : 9 pièces avec `location` gardé, 1 tenue).
- **Anciennes versions** : la v2 réécrit `user_data` en miroir (`syncVersion: 2`) ; le déclencheur `import_legacy_user_data` reprend dans les lignes ce qu'une ancienne version écrit (ajouts, modifications sans conflit), sans jamais effacer. Trace dans `legacy_writes`.
- **App** : synchro ligne par ligne (`rowSync.ts`, `mergeRecords.ts`, `cintre.sync`), le dernier écrit gagne par ligne, copies `cintre.snapshots` gardées. Corbeille des tenues (`cintre.outfitTrash`, 30 jours) dans la page Corbeille ; sauvegarde avec `outfitTrash`.
- **Tests** : SQL de la migration et de la reprise sur une vraie base Postgres en mémoire (`@electric-sql/pglite`, `src/test/synchroV2Sql.test.ts`), fusion, état de synchro, corbeille des tenues.

Plus tard, quand `legacy_writes` ne bouge plus : arrêter le miroir et retirer le déclencheur.

## Lot 7 : ce qui est fait

En production depuis le 17/12/2026. Toute l'interface suit la DA Ay et la maquette du lot 3 (`docs/design/README.md`).

- **Fondations** : jetons Ay en clair et en sombre dans `tokens.css`. Le thème suit le réglage de l'appareil tant qu'Ayman n'a pas choisi (clé `cintre.theme` inchangée). Polices en local, icônes Phosphor, icônes de l'app et du manifeste refaites avec le logo.
- **Coquille** : barre latérale sur ordinateur (≥ 900 px), onglets en bas sur téléphone, « Ajouter » en haut. « Enregistré sur cet appareil » dans le pied de page.
- **Écrans** : accueil (chips « Par type » vers `/garde-robe?type=…`), garde-robe en une grille, nouvelle fiche pièce `/garde-robe/:id` (lecture, puis « Modifier »), ajout et modification, tenues et composeur, partage et vote, calendrier, Moi (listes, pastille « Connecté »), et toutes les pages cachées (chiffres, bilan, lookbook, associations, profil, styliste, valise, sauvegarde, archives, corbeille, catalogue).
- **Retirés** : bordures noires épaisses, majuscules forcées (noms des pièces compris), italiques, couleurs « candy », emoji d'interface. Les emoji choisis par l'utilisateur et les réactions des votes restent.
- **Aucun changement** de format stocké, de clé, de synchro ni de backend.
- **Vérifié** : contraste AA calculé sur tous les couples texte/fond des jetons (le plus bas : 4,55:1) ; captures de 390 à 1440 px en clair et en sombre, sans débordement.

Écarts avec la maquette (`docs/design/README.md`) validés par Ayman le 18/12/2026.

## Lot 6 : ce qui est fait

Fusionné dans `main`. Copie de la base avant changement : `%TEMP%\cintre-lot6\` (état, fonctions déployées).

- **Sauvegarde** : `scripts/sauvegarde-supabase.mjs`, lancé chaque jour à 13 h par la tâche Windows « Cintre - sauvegarde Supabase ». Copies dans `Documents\Cintré-sauvegardes\`. La tâche lance le script du dossier principal (`main`). Détail : `docs/runbooks/sauvegarder.md`.
- **Migrations** : `supabase/migrations/`. L'état initial est marqué « appliqué » ; les trois migrations du lot 6 sont poussées en ligne le 17/12/2026.
- **Règles d'accès** : `anon` n'a plus de droit sur les tables ; plus de `TRUNCATE` ; tailles et nombre de partages limités (50 par compte) ; bucket `photos` à 5 Mo, images seulement.
- **Votes** : par `vote_shared_look` seulement, un par navigateur et par partage, 500 par partage.
- **Fonctions Gemini** : comptes connectés seulement, quota par jour (`recognize` 30, `stylist` 20), redéployées (`recognize` v9, `stylist` v11). `recognize` connaît le type `vestes`.
- **Front** : « Remplir avec la photo » caché hors connexion ; page Styliste réservée aux comptes ; messages pour session expirée, limite du jour, trop de partages.

## Lot 4 : ce qui est fait

Aucun format stocké ni la synchro n'ont changé. Détail dans `docs/architecture/vue-ensemble.md`.

- Couche `src/entities/` : `piece`, `outfit`, `worn-log` (modèles, lecture, contextes). Couches `app → features → entities → shared`.
- Plus aucune boucle entre features. `piece-form` n'importe plus que `shops`.
- Le lint refuse les imports interdits entre couches et les boucles d'imports. Un test Vitest (`src/test/architecture.test.ts`) refuse tout nouveau lien entre features hors liste.
- Pages chargées à la demande, sauf l'accueil : JS principal de 463,6 kB à 312,5 kB (145,8 à 100,3 kB gzip).
- Code mort retiré : `IconLink`, `scroll.ts`, `useDebouncedValue`, `colorOptions.ts`, `OWNERSHIP_STATUS_ICONS` ; des fonctions utilisées dans leur seul fichier ne sont plus exportées. Fonctions masquées en V1 gardées.
- Paquet renommé `cintre`.

- Production (avec Supabase) : JS principal 529,6 kB (156,2 kB gzip), environ 150 kB de moins qu'avant. Une app restée ouverte qui ne trouve plus une page d'une ancienne version se recharge une fois (`vite:preloadError`, `src/app/main.tsx`).
- 6 tests E2E échouaient déjà avant le lot 4 (pages masquées en V1, journey, thème sombre, wrapped-lookbook). Tous verts au lot 8.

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
- Vérifié le 17/12/2026 par l'API : Vercel (projet `cintre-app`, branche `main`, variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` en preview et production) ; fonctions Supabase `stylist` et `recognize` actives avec `verify_jwt` (projet `pdurljcnffavtqvgtqdj`).

## Lot 3 : ce qui est fait

`maquette/cintre-ay.html` (détail dans `docs/design/README.md`). L'interface réelle n'est pas touchée. Choix validés par Ayman le 17/12/2026 :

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
- Défaut de fond corrigé au lot 1 : `parseWardrobe` n'écarte plus une pièce pour un champ manquant.

## Reconstruction : faite le 17/12/2026 à 19 h 05 UTC

- 24 pièces écrites dans `user_data` du compte `e5358cdd…` (un seul `UPDATE`, conditionné à la date de la ligne lue). 17 gardent leur identifiant d'origine, donc les 9 tenues sont complètes ; 6 maillots du Barça ; 1 pièce « Photos à trier » avec les 3 JPEG jamais vus.
- Noms, types et couleurs lus sur les photos. Chaque pièce a `location: "armoire"` : vérifié, le code d'avant `2fd60a9` lit les 24 pièces.
- L'ancienne ligne (garde-robe vide) est dans `user_data_history`, et en copie dans `%LOCALAPPDATA%\Temp\cintre-recup\user_data-ayman-2026-12-17.json`.
- Les appareils récupèrent les pièces à l'ouverture et téléchargent les photos depuis le bucket.

## Lot 1 : terminé

- Lecture tolérante et rangement gardé à l'envoi (commit `6e37b35`, en production, vérifié dans le JS en ligne). 837 tests verts.
- Historique côté cloud : table `user_data_history` + déclencheur, 90 jours (aussi dans `supabase/schema.sql`).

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
- Supabase : aucune sauvegarde quotidienne visible (`backups: []`, pas de PITR, offre gratuite). Seuls filets : `user_data_history` (90 jours) et les copies locales. À traiter au lot 6.

## Ce qu'on savait avant

- Ayman utilisait `cintre-app.vercel.app`, avec le même compte sur plusieurs appareils.
- Trois défauts lus dans le code : le cloud stocke un seul bloc JSON sans historique et remplace tout le local dès qu'il contient une pièce ou une tenue ; une session perdue vidait l'appareil (corrigé en local) ; supprimer une tenue est définitif.

## Pièges de cette machine (Windows)

- Dans l'outil PowerShell, `npx vitest run | ...` ne rend pas la main. Lancer Vitest via Python (`subprocess.run(..., shell=True, stdin=subprocess.DEVNULL)`) en écrivant la sortie dans un fichier, avec `--reporter=dot`. Suite complète : environ 70 s.
- `gh` n'est pas dans le PATH : `C:\Program Files\GitHub CLI\gh.exe`, connecté au compte `aymanmechal`.
- Sortie Python en cp1252 : commencer par `sys.stdout.reconfigure(encoding='utf-8')`.
- Les tests supposent `VITE_SHOW_ALL_FEATURES=true`, fixé dans `vite.config.ts`.
- Les données locales de Chrome sont lisibles hors navigateur : `localStorage` et IndexedDB dans `%LOCALAPPDATA%\Google\Chrome\User Data\Default\`. Copier le dossier avant lecture. Lecteur LevelDB écrit pour le lot 1 : `%LOCALAPPDATA%\Temp\cintre-recup\ldb_dump.py` (dépend de `cramjam`).
- Mot de passe de la base changé le 17/12/2026 (API de gestion). Le mot de passe en clair de `Projets/Archives/Cintré/Cintré.txt` n'ouvre pas la base ; s'il sert au compte supabase.com, Ayman doit le changer.
- Seconde sauvegarde chaque nuit dans le dépôt privé `aymanmechal/cintre-sauvegardes` (base, comptes, photos ; 90 jours). Voir `docs/runbooks/sauvegarder.md`.

## Chiffres de référence

- Vitest : 922 tests verts, 9 ignorés (18/12/2026) (disponibilité masquée par `SHOW_AVAILABILITY`).
- Lint : 0 erreur, 0 avertissement.
- Build avant refonte : `index.js` 459 ko (144 ko gzip), `index.css` 78 ko, plus le moteur de détourage (wasm de 24 Mo, chargé à la demande).
- Playwright : 39 tests verts, environ 40 s (Chromium installé avec `npx playwright install chromium`).
- JS principal : 392,0 kB (121,8 kB gzip) après le lot 8.
