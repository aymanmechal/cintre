import {
  COLD_BELOW_TEMPERATURE,
  COLD_FROM_MIN_TEMPERATURE,
  HOT_FROM_TEMPERATURE,
  JACKET_TIERS_BY_FEEL,
  LIGHT_TOP_SUBTYPES,
  PieceFit,
  RAIN_JACKET_TIERS,
  RAIN_SUBTYPE_FIT,
  RAINY_FROM_PROBABILITY,
  SEASON_FIT_BY_FEEL,
  SUBTYPE_FIT_BY_FEEL,
  WeatherFeel,
} from '../constants/weather';
import type { WeatherSummary } from '../types/weather';
import { OUTFIT_SLOT_BY_PIECE_TYPE, OutfitSlot } from '../../../entities/outfit/constants/outfits';
import type { Outfit, OutfitIdea } from '../../../entities/outfit/types/outfit';
import { buildOutfitIdeas, isWearable } from '../../../entities/outfit/utils/combinations';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { Season } from '../../../entities/piece/constants/seasons';
import { subtypeOrGuess } from '../../../entities/piece/utils/subtypeGuess';

export interface WeatherIdeas {
  ideas: OutfitIdea[];
  preferredCount: number;
}

export function toWeatherFeel(weather: WeatherSummary): WeatherFeel {
  const averageTemperature = (weather.minTemperature + weather.maxTemperature) / 2;
  if (
    averageTemperature < COLD_BELOW_TEMPERATURE ||
    weather.minTemperature <= COLD_FROM_MIN_TEMPERATURE
  )
    return WeatherFeel.Cold;
  if (averageTemperature >= HOT_FROM_TEMPERATURE) return WeatherFeel.Hot;
  return WeatherFeel.Mild;
}

export function isRainy(weather: WeatherSummary): boolean {
  return weather.rainProbability >= RAINY_FROM_PROBABILITY;
}

export function needsJacket(weather: WeatherSummary): boolean {
  return toWeatherFeel(weather) === WeatherFeel.Cold || isRainy(weather);
}

function slotOf(item: WardrobeItem): OutfitSlot {
  return OUTFIT_SLOT_BY_PIECE_TYPE[item.piece.pieceType];
}

function listFits(item: WardrobeItem, weather: WeatherSummary): (PieceFit | undefined)[] {
  const { season } = item.piece;
  const subtype = subtypeOrGuess(item.piece);
  const feel = toWeatherFeel(weather);
  const fits = [
    season === null ? undefined : SEASON_FIT_BY_FEEL[feel][season],
    subtype === null ? undefined : SUBTYPE_FIT_BY_FEEL[feel][subtype],
  ];
  if (!isRainy(weather)) return fits;
  const isSummerShoes = slotOf(item) === OutfitSlot.Shoes && season === Season.Summer;
  const rainFit = subtype === null ? undefined : RAIN_SUBTYPE_FIT[subtype];
  return [...fits, isSummerShoes ? PieceFit.Never : rainFit];
}

export function fitsWeather(item: WardrobeItem, weather: WeatherSummary): boolean {
  return !listFits(item, weather).includes(PieceFit.Never);
}

// Plus le score est haut, mieux la pièce va avec la météo. 0 : rien ne le dit (ni saison ni
// sous-catégorie).
function scoreForWeather(item: WardrobeItem, weather: WeatherSummary): number {
  return listFits(item, weather).reduce(
    (score, fit) => score + (fit === PieceFit.Good ? 1 : fit === PieceFit.Poor ? -1 : 0),
    0,
  );
}

function sortForWeather(items: readonly WardrobeItem[], weather: WeatherSummary): WardrobeItem[] {
  return items.toSorted(
    (first, second) => scoreForWeather(second, weather) - scoreForWeather(first, weather),
  );
}

function keepBestScored(items: readonly WardrobeItem[], weather: WeatherSummary): WardrobeItem[] {
  const sorted = sortForWeather(items, weather);
  const best = sorted.length > 0 ? scoreForWeather(sorted[0], weather) : 0;
  return sorted.filter((item) => scoreForWeather(item, weather) === best);
}

function jacketTier(item: WardrobeItem, weather: WeatherSummary): number | null {
  const feel = toWeatherFeel(weather);
  const tiers =
    isRainy(weather) && feel !== WeatherFeel.Cold ? RAIN_JACKET_TIERS : JACKET_TIERS_BY_FEEL[feel];
  const subtype = subtypeOrGuess(item.piece);
  const index = tiers.findIndex((tier) => subtype !== null && tier.includes(subtype));
  if (index >= 0) return index;
  return needsJacket(weather) ? tiers.length : null;
}

function selectJackets(items: readonly WardrobeItem[], weather: WeatherSummary): WardrobeItem[] {
  const jackets = items.filter(
    (item) => slotOf(item) === OutfitSlot.Jacket && jacketTier(item, weather) !== null,
  );
  const bestTier = Math.min(...jackets.map((item) => jacketTier(item, weather) ?? Infinity));
  return keepBestScored(
    jackets.filter((item) => jacketTier(item, weather) === bestTier),
    weather,
  );
}

function selectSuitableItems(
  items: readonly WardrobeItem[],
  weather: WeatherSummary,
): WardrobeItem[] {
  return items.filter((item) => isWearable(item) && fitsWeather(item, weather));
}

export function hasJacketForWeather(
  items: readonly WardrobeItem[],
  weather: WeatherSummary,
): boolean {
  return selectJackets(selectSuitableItems(items, weather), weather).length > 0;
}

function isLightTopAlone(item: WardrobeItem, hasJacket: boolean, weather: WeatherSummary): boolean {
  const subtype = subtypeOrGuess(item.piece);
  return (
    !hasJacket &&
    toWeatherFeel(weather) === WeatherFeel.Cold &&
    subtype !== null &&
    LIGHT_TOP_SUBTYPES.includes(subtype)
  );
}

// Une idée par haut, du haut qui va le mieux au moins bien. Bas et chaussures : ceux qui vont
// le mieux d'abord, les autres seulement si rien ne va avec ce haut.
export function buildWeatherIdeas(
  items: readonly WardrobeItem[],
  outfits: readonly Outfit[],
  weather: WeatherSummary,
): WeatherIdeas {
  const suitable = selectSuitableItems(items, weather);
  const jackets = selectJackets(suitable, weather);
  const tops = sortForWeather(
    suitable.filter(
      (item) =>
        slotOf(item) === OutfitSlot.Top && !isLightTopAlone(item, jackets.length > 0, weather),
    ),
    weather,
  );
  const others = suitable.filter((item) => slotOf(item) !== OutfitSlot.Top);
  const preferred = [OutfitSlot.Bottom, OutfitSlot.Shoes].flatMap((slot) =>
    keepBestScored(
      others.filter((item) => slotOf(item) === slot),
      weather,
    ),
  );
  const scored = tops.flatMap((top, index) => {
    const jacket = jackets[index % jackets.length];
    const anchors = jacket ? [jacket, top] : [top];
    const idea =
      buildOutfitIdeas(anchors, preferred, outfits)[0] ??
      buildOutfitIdeas(anchors, others, outfits)[0] ??
      buildOutfitIdeas([top], others, outfits)[0];
    return idea ? [{ idea, score: scoreForWeather(top, weather) }] : [];
  });
  const bestScore = scored[0]?.score;
  return {
    ideas: scored.map(({ idea }) => idea),
    preferredCount: scored.filter(({ score }) => score === bestScore).length,
  };
}

// Le premier tour part d'une des meilleures idées (une autre chaque jour), puis « Une autre »
// passe à la suivante.
export function pickWeatherIdea(
  { ideas, preferredCount }: WeatherIdeas,
  today: Date,
  shuffleCount: number,
): OutfitIdea | null {
  if (ideas.length === 0) return null;
  const firstIndex = today.getDate() % Math.max(preferredCount, 1);
  return ideas[(firstIndex + shuffleCount) % ideas.length];
}
