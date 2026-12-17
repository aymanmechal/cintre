# Sécurité

État au 17 décembre 2026, après le lot 6.

## Problèmes restants

| Problème                                                                                    | Où                             | Risque                                                                                                                |
| ------------------------------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `user_data` : le dernier qui écrit gagne.                                                   | base                           | Une écriture fausse remplace tout. L'ancienne version reste 90 jours dans `user_data_history`. Lot 5.                 |
| Les votes sont liés à un identifiant de navigateur, pas à une personne.                     | `vote_shared_look`             | En vidant son navigateur, on peut revoter. Plafond de 500 votes par partage.                                          |
| CORS ouvert à tous (`*`) sur les fonctions Gemini.                                          | `supabase/functions/_shared/`  | Faible : il faut un compte, et le quota borne le coût.                                                                |
| Sauvegardes : PC d'Ayman et dépôt privé `cintre-sauvegardes` (90 jours).                    | `docs/runbooks/sauvegarder.md` | Jamais de sauvegarde dans `cintre`, qui est public.                                                                   |
| Un ancien mot de passe est en clair dans `Projets/Archives/Cintré/Cintré.txt` (hors dépôt). | disque d'Ayman                 | Il n'ouvre plus la base (mot de passe changé le 17/12/2026). S'il sert au compte supabase.com, Ayman doit le changer. |

## Ce qui est en place

- RLS sur toutes les tables de `public`. `anon` n'a de droit sur aucune table : il passe par `get_shared_look` et `vote_shared_look`.
- Plus de `TRUNCATE`, `REFERENCES` ni `TRIGGER` pour `anon` et `authenticated` (TRUNCATE ne passe pas par la RLS).
- Fonctions Gemini réservées aux comptes connectés, avec un quota par jour (`ai_usage`). Elles ne renvoient plus de détail d'erreur.
- Votes : un par navigateur et par partage, choix vérifié, 500 par partage.
- Partages : 1 à 4 tenues, < 3 Mo, 50 par compte.
- `user_data.content` < 5 Mo. Bucket `photos` privé, rangé par compte, 5 Mo par fichier, images seulement.
- Clé Gemini seulement côté serveur.
- Copie quotidienne de la base et des photos sur le PC.

Détail : `docs/backend/supabase.md` et `docs/backend/fonctions.md`.
