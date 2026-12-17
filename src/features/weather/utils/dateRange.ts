import { FORECAST_HORIZON_DAYS } from '../constants/weather';
import type { DateRange } from '../types/weather';
import { countDaysSince } from '../../../entities/piece/utils/wornDates';
import { toIsoDate } from '../../../shared/utils/dates';

export function buildDayRange(date: Date): DateRange {
  const isoDate = toIsoDate(date);
  return { startDate: isoDate, endDate: isoDate };
}

export function isWithinForecast({ endDate }: DateRange, today: Date): boolean {
  return -countDaysSince(endDate, today) < FORECAST_HORIZON_DAYS;
}
