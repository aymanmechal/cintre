# Chiffres, bilan et profil

Dossiers : `stats`, `wrapped`, `profile`. Visibles en V1, par la page Moi.

| Route       | Page               |
| ----------- | ------------------ |
| `/chiffres` | `StatsPage`        |
| `/bilan`    | `WrappedPage`      |
| `/profil`   | `StyleProfilePage` |

## Ce que ça fait

- Chiffres (`stats`) : dépenses, coût moyen par port, pièces jamais portées, classements des pièces. Les ports viennent du calendrier (jours passés × pièces de la tenue).
- Budget du mois : montant dans `cintre.budget` (hors sauvegarde et hors cloud). Dépenses = prix des pièces possédées achetées ce mois-ci.
- « Toujours les mêmes ? » : part des 3 pièces les plus portées, affichée à partir de 10 ports.
- Bilan (`wrapped`) : ce mois-ci ou cette année. Pièce n°1, tenue préférée, couleur la plus portée, pièces pas portées, achats. Rien n'est stocké.
- Profil de style (`profile`) : style (sobre, touche de couleur, audacieux), couleurs dominantes, pièces fétiches, occasion favorite. Calculé à partir des tenues et des goûts (`cintre.tastes`).

## À savoir

- `stats` n'importe aucune autre feature : pièces et nombre de ports viennent de `src/entities/` (`piece`, `worn-log`). `piece-form` lit aussi le nombre de ports pour le coût par port.
