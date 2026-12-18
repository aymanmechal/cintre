import {
  NO_JACKET_TIP,
  RAIN_TIP,
  WEATHER_FEEL_LABELS,
  WEATHER_FEEL_TIPS,
} from '../constants/weather';
import type { WeatherSummary } from '../types/weather';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import { hasJacketForWeather, isRainy, needsJacket, toWeatherFeel } from './weatherOutfit';

export function formatTemperatureRange(weather: WeatherSummary): string {
  const min = Math.round(weather.minTemperature);
  const max = Math.round(weather.maxTemperature);
  return `${min} à ${max} °C`;
}

export function formatRainChance(weather: WeatherSummary): string {
  return `${Math.round(weather.rainProbability)} % de risque de pluie`;
}

export function formatWeatherFeel(weather: WeatherSummary): string {
  return WEATHER_FEEL_LABELS[toWeatherFeel(weather)];
}

export function buildWeatherTips(
  weather: WeatherSummary,
  items: readonly WardrobeItem[],
): string[] {
  const tips = [WEATHER_FEEL_TIPS[toWeatherFeel(weather)]];
  if (isRainy(weather)) tips.push(RAIN_TIP);
  if (needsJacket(weather) && !hasJacketForWeather(items, weather)) tips.push(NO_JACKET_TIP);
  return tips;
}
