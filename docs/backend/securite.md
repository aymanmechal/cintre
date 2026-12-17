# Sécurité : problèmes connus

État au 17 décembre 2026. Les corrections sont prévues au lot 6 de `PLAN.md`, sauf mention contraire.

| Problème                                                                                      | Où                                    | Risque                                                                                                                 |
| --------------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Les fonctions Gemini ne vérifient ni le compte ni un quota. CORS ouvert à tous (`*`).         | `supabase/functions/*/index.ts`       | Quiconque a la clé anon (publique, dans le JS en ligne) peut faire payer des appels Gemini.                            |
| `look_votes` accepte des insertions anonymes sans limite.                                     | `schema.sql`                          | Votes truqués, table remplie à volonté.                                                                                |
| `shared_looks.looks` peut peser près de 3 Mo, sans limite du nombre de partages.              | `schema.sql`                          | Stockage rempli par un compte.                                                                                         |
| Bucket `photos` sans limite de taille ni de type.                                             | `schema.sql`, base                    | Fichiers lourds ou d'un autre type dans son dossier.                                                                   |
| `user_data` : le dernier qui écrit gagne.                                                     | `schema.sql`                          | Une écriture fausse remplace tout. Depuis le lot 1, l'ancienne version reste 90 jours dans `user_data_history`. Lot 5. |
| `stylist` renvoie le texte de l'erreur au navigateur (`detail`).                              | `supabase/functions/stylist/index.ts` | Fuite de détails techniques.                                                                                           |
| Pas de migrations versionnées ni de `.env.example`.                                           | dépôt                                 | Base et code peuvent diverger sans qu'on le voie.                                                                      |
| Un mot de passe Supabase est en clair dans `Projets/Archives/Cintré/Cintré.txt` (hors dépôt). | disque d'Ayman                        | Ayman doit le changer. Ne pas l'utiliser.                                                                              |
| Sauvegardes Supabase (Database > Backups) non vérifiées.                                      | console Supabase                      | Pas de retour arrière connu côté base.                                                                                 |

Ce qui est en place : RLS sur les trois tables, bucket privé rangé par compte, clé Gemini seulement côté serveur, page de partage servie par une fonction SQL qui ne rend qu'un partage à la fois.
