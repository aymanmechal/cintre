# Fonctions Supabase (Edge Functions)

Deux fonctions Deno dans `supabase/functions/`. Elles appellent Gemini (`gemini-3.5-flash-lite`) avec une réponse JSON imposée. Secret côté Supabase : `GEMINI_API_KEY`. L'app les appelle par `supabase.functions.invoke`.

## `recognize`

- Appelée par « Remplir avec la photo » sur la fiche d'une pièce (`piece-form`).
- Reçoit `{ image }` : data URL JPEG, PNG ou WebP, 2 Mo au plus.
- Rend `{ title, pieceType, color, season }`. L'app ignore les valeurs inconnues (`parsePhotoRecognition`).
- La liste des types n'a pas `vestes`, qui existe dans l'app : les vestes sont rangées dans `hauts`.

## `stylist`

- Appelée par la page Styliste (masquée en V1).
- Reçoit `{ wish, pieces }` : envie de 300 caractères au plus, 1 à 400 pièces (nom, type, couleur, saison, marque, tags ; ni photo ni prix).
- Rend `{ pieceIds, explanation }`. L'app ne garde que des pièces possédées et disponibles (`toStylistSuggestion`).

## Erreurs

`missing_key` (500), `invalid_request` (400), `ai_failed` (502). `stylist` renvoie aussi le texte de l'erreur dans `detail`.

## Déployer

Pas de Supabase CLI sur cette machine, pas de `supabase/config.toml`. La façon dont les fonctions ont été déployées (et le réglage `verify_jwt`) n'est pas vérifiée. Voir `docs/runbooks/deployer.md`.

Problèmes connus : `docs/backend/securite.md`.
