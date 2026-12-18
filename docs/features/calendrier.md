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
- Météo (`weather`) : rien n'est demandé au réseau avant le choix d'un lieu (position arrondie à 2 décimales, ou ville). Prévision Open-Meteo. Lieu gardé dans `cintre.weatherPlace`.
- Tenue météo (`utils/weatherOutfit.ts`, règles dans `constants/weather.ts`) : froid si la moyenne est sous 12 °C ou le minimum à 8 °C ou moins, chaud à partir de 22 °C de moyenne, pluie à partir de 50 %.
  - Froid : une veste (manteau ou doudoune d'abord, puis imperméable, puis une autre). Ni débardeur, ni maillot de foot, ni chemisette, ni short, ni sandales, ni pièce d'été. T-shirt et polo seulement avec une veste, après pull et sweat.
  - Pluie : une veste (imperméable d'abord), ni sandales, ni chaussures d'été, ni maillot de foot.
  - Doux : une veste légère si elle existe. Chaud : pas de veste (sauf pluie), pas de pièce d'hiver.
  - Saison et sous-catégorie donnent un score. Sans sous-catégorie, celle devinée depuis le nom sert (rien n'est écrit). Une pièce sans l'une ni l'autre reste possible, après celles qui vont avec la météo. Une idée par haut, la première parmi les meilleures (change chaque jour), « Une autre tenue » passe à la suivante.
  - Pas de veste alors qu'il en faut une : la tenue est proposée quand même et un conseil dit « Pense à une veste ».
- Valise (masquée) : destination, départ, 1 à 14 jours. Un haut pour 2 jours, un bas pour 3, une paire de chaussures, une tenue par jour. Données dans `cintre.suitcase`.

## À savoir

- Le journal des tenues portées et le nombre de ports sont dans `src/entities/worn-log/`. `calendar` n'importe aucune autre feature.
- `suitcase` dépend de `weather`, qui dépend de `outfits` (voir `docs/architecture/vue-ensemble.md`).
