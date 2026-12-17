import { describe, expect, it } from 'vitest';
import { addDays, formatFullDate, toIsoDate } from './dates';

describe('dates', () => {
  it('écrit une date au format AAAA-MM-JJ', () => {
    expect(toIsoDate(new Date(2025, 2, 5))).toBe('2025-03-05');
  });

  it('passe au mois suivant', () => {
    expect(addDays('2026-03-31', 1)).toBe('2026-04-01');
  });

  it('écrit la date en toutes lettres', () => {
    expect(formatFullDate('2026-10-22')).toBe('jeudi 22 octobre');
  });
});
