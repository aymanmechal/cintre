# Calendrier, météo et valise

Dossiers : `calendar`, `weather`, `suitcase`.

| Route         | Page           | V1               |
| ------------- | -------------- | ---------------- |
| `/calendrier` | `CalendarPage` | oui              |
| `/valise`     | `SuitcasePage` | non (`Suitcase`) |

La carte météo n'a pas de route : elle est sur l'accueil, visible en V1.

## Ce que ça fait

- Calendrier par mois. On note une tenue sur un jour : jour passé = tenue portée, jour futur = tenue prévue. Données dans `cintre.wornlog`.
- Les jours passés mettent à jour la date de dernier port des pièces (`useSyncWornOutfits`, lancé par `Layout`) et le nombre de ports (`entities/worn-log/utils/wearCounts.ts`), utilisé par les chiffres et le coût par port.
- En ajoutant une tenue, rappel des pièces déjà portées la même semaine, du lundi au dimanche (`utils/repeatedPieces.ts`).
- Carte « demain » en haut du calendrier : tenue prévue et pièces à cocher (`utils/tomorrowPlan.ts`).
- Météo (`weather`) : rien n'est demandé au réseau avant le choix d'un lieu (position arrondie à 2 décimales, ou ville). Prévision Open-Meteo. Chaud à partir de 22 °C, froid sous 12 °C, pluie à partir de 50 % : les pièces qui ne vont pas sont écartées des idées. Lieu gardé dans `cintre.weatherPlace`.
- Valise (masquée) : destination, départ, 1 à 14 jours. Un haut pour 2 jours, un bas pour 3, une paire de chaussures, une tenue par jour. Données dans `cintre.suitcase`.

## À savoir

- Le journal des tenues portées et le nombre de ports sont dans `src/entities/worn-log/`. `calendar` n'importe aucune autre feature.
- `suitcase` dépend de `weather`, qui dépend de `outfits` (voir `docs/architecture/vue-ensemble.md`).
