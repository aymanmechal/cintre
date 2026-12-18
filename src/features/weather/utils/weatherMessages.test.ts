import { describe, expect, it } from 'vitest';
import { NO_JACKET_TIP, RAIN_TIP } from '../constants/weather';
import { PieceType } from '../../../entities/piece/constants/categories';
import { makeWardrobeItem } from '../../../test/factories';
import {
  buildWeatherTips,
  formatRainChance,
  formatTemperatureRange,
  formatWeatherFeel,
} from './weatherMessages';

const RAINY_DAY = { minTemperature: 8.6, maxTemperature: 13.2, rainProbability: 70 };

describe('weatherMessages', () => {
  it('résume la journée', () => {
    expect(formatTemperatureRange(RAINY_DAY)).toBe('9 à 13 °C');
    expect(formatRainChance(RAINY_DAY)).toBe('70 % de risque de pluie');
    expect(formatWeatherFeel(RAINY_DAY)).toBe('Il fait froid');
  });

  it('ajoute le conseil pluie seulement quand il risque de pleuvoir', () => {
    expect(buildWeatherTips(RAINY_DAY, [])).toContain(RAIN_TIP);
    expect(buildWeatherTips({ ...RAINY_DAY, rainProbability: 0 }, [])).not.toContain(RAIN_TIP);
  });

  it('pense à une veste quand il en faut une et qu’il n’y en a pas', () => {
    const jacket = makeWardrobeItem({ pieceType: PieceType.Jackets });
    expect(buildWeatherTips(RAINY_DAY, [])).toContain(NO_JACKET_TIP);
    expect(buildWeatherTips(RAINY_DAY, [jacket])).not.toContain(NO_JACKET_TIP);
    expect(
      buildWeatherTips({ minTemperature: 20, maxTemperature: 30, rainProbability: 0 }, []),
    ).not.toContain(NO_JACKET_TIP);
  });
});
