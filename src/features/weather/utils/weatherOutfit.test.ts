import { describe, expect, it } from 'vitest';
import { WeatherFeel } from '../constants/weather';
import {
  buildWeatherIdeas,
  fitsWeather,
  isRainy,
  pickWeatherIdea,
  toWeatherFeel,
} from './weatherOutfit';
import { toIdeaPieceIds } from '../../../entities/outfit/utils/combinations';
import { PieceType } from '../../../entities/piece/constants/categories';
import { Season } from '../../../entities/piece/constants/seasons';
import { PieceSubtype } from '../../../entities/piece/constants/subtypes';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';

const COLD_RAIN = { minTemperature: 5, maxTemperature: 10, rainProbability: 80 };
const AYMAN_DAY = { minTemperature: 7, maxTemperature: 12, rainProbability: 100 };
const COLD_DRY = { minTemperature: 3, maxTemperature: 9, rainProbability: 0 };
const MILD = { minTemperature: 12, maxTemperature: 18, rainProbability: 10 };
const MILD_RAIN = { ...MILD, rainProbability: 70 };
const HOT = { minTemperature: 20, maxTemperature: 30, rainProbability: 0 };

const SWEATER = makeWardrobeItem({ id: 1, pieceType: PieceType.Tops, season: Season.Winter });
const TANK_TOP = makeWardrobeItem({ id: 2, pieceType: PieceType.Tops, season: Season.Summer });
const JEANS = makeWardrobeItem({ id: 3, pieceType: PieceType.Bottoms });
const SANDALS = makeWardrobeItem({ id: 4, pieceType: PieceType.Shoes, season: Season.Summer });
const BOOTS = makeWardrobeItem({ id: 5, pieceType: PieceType.Shoes, season: Season.Winter });
const WARDROBE = [SWEATER, TANK_TOP, JEANS, SANDALS, BOOTS];

function piece(id: number, pieceType: PieceType, subtype: PieceSubtype | null = null) {
  return makeWardrobeItem({ id, pieceType, subtype });
}

const BARCA = piece(10, PieceType.Tops, PieceSubtype.FootballShirt);
const PULL = piece(11, PieceType.Tops, PieceSubtype.Sweater);
const COAT = piece(12, PieceType.Jackets, PieceSubtype.Coat);
const JEAN = piece(13, PieceType.Bottoms, PieceSubtype.Jeans);
const SNEAKERS = piece(14, PieceType.Shoes, PieceSubtype.Sneakers);
const TEE = piece(15, PieceType.Tops, PieceSubtype.TShirt);
const RAINCOAT = piece(16, PieceType.Jackets, PieceSubtype.Raincoat);
const LIGHT_JACKET = piece(17, PieceType.Jackets, PieceSubtype.LightJacket);
const SHORTS = piece(18, PieceType.Bottoms, PieceSubtype.Shorts);
const PLAIN_TOP = piece(19, PieceType.Tops);

function ideaIds(items: readonly WardrobeItem[], weather: typeof MILD): number[][] {
  return buildWeatherIdeas(items, [], weather).ideas.map(toIdeaPieceIds);
}

describe('toWeatherFeel', () => {
  it('se base sur la moyenne et sur le minimum de la journée', () => {
    expect(toWeatherFeel(COLD_RAIN)).toBe(WeatherFeel.Cold);
    expect(toWeatherFeel({ minTemperature: 8, maxTemperature: 20, rainProbability: 0 })).toBe(
      WeatherFeel.Cold,
    );
    expect(toWeatherFeel(MILD)).toBe(WeatherFeel.Mild);
    expect(toWeatherFeel(HOT)).toBe(WeatherFeel.Hot);
  });

  it('annonce la pluie à partir de 50 %', () => {
    expect(isRainy(COLD_RAIN)).toBe(true);
    expect(isRainy(MILD)).toBe(false);
  });
});

describe('fitsWeather', () => {
  it('écarte les pièces d’été quand il fait froid', () => {
    expect(fitsWeather(TANK_TOP, COLD_RAIN)).toBe(false);
    expect(fitsWeather(SWEATER, COLD_RAIN)).toBe(true);
  });

  it('écarte les pièces d’hiver quand il fait chaud', () => {
    expect(fitsWeather(SWEATER, HOT)).toBe(false);
    expect(fitsWeather(SANDALS, HOT)).toBe(true);
  });

  it('écarte les chaussures d’été sous la pluie', () => {
    expect(fitsWeather(SANDALS, { ...HOT, rainProbability: 90 })).toBe(false);
  });

  it('garde les maillots de foot par temps doux ou chaud, jamais par froid ou pluie', () => {
    expect(fitsWeather(BARCA, MILD)).toBe(true);
    expect(fitsWeather(BARCA, HOT)).toBe(true);
    expect(fitsWeather(BARCA, COLD_DRY)).toBe(false);
    expect(fitsWeather(BARCA, MILD_RAIN)).toBe(false);
  });

  it('garde tout quand il fait doux, même les pièces sans saison', () => {
    expect(WARDROBE.every((item) => fitsWeather(item, MILD))).toBe(true);
  });
});

describe('buildWeatherIdeas', () => {
  it('7 à 12 °C et pluie : manteau et pull, jamais le maillot', () => {
    const ideas = ideaIds([BARCA, PULL, COAT, JEAN, SNEAKERS], AYMAN_DAY);
    expect(ideas).toEqual([[12, 11, 13, 14]]);
  });

  it('7 à 12 °C et pluie : devine la sous-catégorie depuis le nom quand elle manque', () => {
    const named = [
      makeWardrobeItem({ id: 20, pieceType: PieceType.Tops, title: 'Maillot Barça' }),
      makeWardrobeItem({ id: 21, pieceType: PieceType.Tops, title: 'Pull marin' }),
      makeWardrobeItem({ id: 22, pieceType: PieceType.Jackets, title: 'Manteau laine' }),
      makeWardrobeItem({ id: 23, pieceType: PieceType.Bottoms, title: 'Jean brut' }),
      makeWardrobeItem({ id: 24, pieceType: PieceType.Shoes, title: 'Baskets blanches' }),
    ];
    expect(ideaIds(named, AYMAN_DAY)).toEqual([[22, 21, 23, 24]]);
  });

  it('par froid, prend le manteau avant une autre veste', () => {
    const [first] = ideaIds([LIGHT_JACKET, COAT, PULL, JEAN], COLD_DRY);
    expect(first).toEqual([12, 11, 13]);
  });

  it('sous la pluie, prend l’imperméable d’abord', () => {
    const [first] = ideaIds([LIGHT_JACKET, RAINCOAT, PLAIN_TOP, JEAN], MILD_RAIN);
    expect(first).toEqual([16, 19, 13]);
  });

  it('par froid, met le pull avant le t-shirt, et le t-shirt seulement avec une veste', () => {
    expect(ideaIds([TEE, PULL, COAT, JEAN], COLD_DRY)).toEqual([
      [12, 11, 13],
      [12, 15, 13],
    ]);
    expect(ideaIds([TEE, PULL, JEAN], COLD_DRY)).toEqual([[11, 13]]);
  });

  it('par froid, écarte le short et passe les pièces sans précision après', () => {
    const [first] = ideaIds([PULL, PLAIN_TOP, SHORTS, JEANS, JEAN], COLD_DRY);
    expect(first).toEqual([11, 13]);
    expect(ideaIds([PULL, SHORTS], COLD_DRY)).toEqual([]);
  });

  it('par temps doux, ajoute une veste légère mais pas de manteau', () => {
    expect(ideaIds([LIGHT_JACKET, PLAIN_TOP, JEAN], MILD)).toEqual([[17, 19, 13]]);
    expect(ideaIds([COAT, PLAIN_TOP, JEAN], MILD)).toEqual([[19, 13]]);
  });

  it('par temps chaud, ne met pas de veste et accepte le maillot', () => {
    expect(ideaIds([COAT, BARCA, SHORTS], HOT)).toEqual([[10, 18]]);
  });

  it('propose une tenue chaude par temps froid et pluvieux', () => {
    expect(ideaIds(WARDROBE, COLD_RAIN)).toEqual([[1, 3, 5]]);
  });

  it('propose une tenue légère quand il fait chaud', () => {
    expect(ideaIds(WARDROBE, HOT)).toEqual([[2, 3, 4]]);
  });

  it('ne repropose pas une tenue déjà enregistrée', () => {
    const outfits = [makeOutfit({ pieceIds: [1, 3, 5] })];
    expect(buildWeatherIdeas([SWEATER, JEANS, BOOTS], outfits, COLD_RAIN).ideas).toEqual([]);
  });
});

describe('pickWeatherIdea', () => {
  it('commence par une des meilleures idées puis change à chaque tour', () => {
    const weatherIdeas = buildWeatherIdeas([TEE, PULL, COAT, JEAN], [], COLD_DRY);
    const today = new Date(2026, 2, 3);
    expect(pickWeatherIdea(weatherIdeas, today, 0)).toBe(weatherIdeas.ideas[0]);
    expect(pickWeatherIdea(weatherIdeas, today, 1)).toBe(weatherIdeas.ideas[1]);
    expect(pickWeatherIdea({ ideas: [], preferredCount: 0 }, today, 0)).toBeNull();
  });
});
