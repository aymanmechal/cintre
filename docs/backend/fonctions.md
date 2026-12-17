# Fonctions Supabase (Edge Functions)

Deux fonctions Deno dans `supabase/functions/`. Elles appellent Gemini (`gemini-3.5-flash-lite`) avec une réponse JSON imposée. Secret côté Supabase : `GEMINI_API_KEY`. L'app les appelle par `invokeAiFunction` (`src/shared/supabase/aiFunctions.ts`), qui envoie le jeton du compte connecté.

## Accès et quota (depuis le lot 6)

- `verify_jwt` est actif : sans jeton valide, Supabase refuse avant la fonction.
- La clé anon est un jeton valide mais sans compte. Chaque fonction demande donc le compte avec `auth.getUser` (`supabase/functions/_shared/aiAccess.ts`). Sans compte : `401 signed_out`.
- Puis elle appelle la fonction SQL `use_ai_quota` avec le jeton du compte. Celle-ci ajoute 1 au compteur du jour dans `ai_usage` et dit si c'est permis. Quota dépassé : `429 quota_exceeded`.
- Limites par compte et par jour (UTC) : `recognize` 30, `stylist` 20. Elles sont dans `use_ai_quota` (migration `20261217200200_quota_ia.sql`). Pour les changer : nouvelle migration avec un `create or replace function`.
- Une requête mal formée (`400`) n'est pas comptée. Un appel où Gemini échoue (`502`) est compté.
- L'app cache « Remplir avec la photo » hors connexion, et la page Styliste propose de se connecter. Les messages `401` et `429` sont dans `PHOTO_TOOL_MESSAGES` et `STYLIST_STATUS_MESSAGES`.

## `recognize`

- Appelée par « Remplir avec la photo » sur la fiche d'une pièce (`piece-form`).
- Reçoit `{ image }` : data URL JPEG, PNG ou WebP, 2 Mo au plus.
- Rend `{ title, pieceType, color, season }`. Les types sont ceux de l'app, `vestes` compris. L'app ignore les valeurs inconnues (`parsePhotoRecognition`).

## `stylist`

- Appelée par la page Styliste (masquée en V1).
- Reçoit `{ wish, pieces }` : envie de 300 caractères au plus, 1 à 400 pièces (nom, type, couleur, saison, marque, tags ; ni photo ni prix).
- Rend `{ pieceIds, explanation }`. L'app ne garde que des pièces possédées et disponibles (`toStylistSuggestion`).

## Erreurs

`invalid_request` (400), `signed_out` (401), `quota_exceeded` (429), `missing_key` ou `quota_failed` (500), `ai_failed` (502). Aucun détail technique n'est renvoyé au navigateur.

## Déployer

Voir `docs/runbooks/deployer.md`. Version en ligne au 17/12/2026 : `recognize` v9, `stylist` v11, `verify_jwt` actif sur les deux.

## Tester en local

Sans Docker : `npx -y deno check --node-modules-dir=none supabase/functions/recognize/index.ts supabase/functions/stylist/index.ts` (avec `DENO_NO_PACKAGE_JSON=1`). Pour lancer une fonction : `npx -y deno run --allow-net --allow-env --node-modules-dir=none supabase/functions/recognize/index.ts`, avec `SUPABASE_URL`, `SUPABASE_ANON_KEY` et `GEMINI_API_KEY` dans l'environnement. Elle écoute sur `http://localhost:8000`.
