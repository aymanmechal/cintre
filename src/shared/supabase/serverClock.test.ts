import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchWithServerClock, noteServerDate, serverNow } from './serverClock';

const SERVER = Date.parse('2026-12-17T22:00:00.000Z');
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

// Une réponse du serveur reçue tout de suite, quand il est SERVER à son horloge.
function replyAt(serverTime: number): void {
  noteServerDate(new Date(serverTime).toUTCString(), Date.now(), Date.now());
}

function gapToServer(): number {
  return Math.abs(serverNow().getTime() - SERVER);
}

describe('heure du serveur', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    replyAt(Date.now());
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('corrige un appareil en avance d’une heure', () => {
    vi.setSystemTime(SERVER + HOUR);
    replyAt(SERVER);
    expect(gapToServer()).toBeLessThan(1000);
  });

  it('corrige un appareil en retard de 10 minutes', () => {
    vi.setSystemTime(SERVER - 10 * MINUTE);
    replyAt(SERVER);
    expect(gapToServer()).toBeLessThan(1000);
  });

  it('garde l’heure de l’appareil quand l’écart est sous la précision de la mesure', () => {
    vi.setSystemTime(SERVER + 1500);
    replyAt(SERVER);
    expect(serverNow().getTime()).toBe(SERVER + 1500);
  });

  it('ne tient pas compte d’un en-tête absent ou illisible', () => {
    vi.setSystemTime(SERVER + HOUR);
    replyAt(SERVER);
    noteServerDate(null, Date.now(), Date.now());
    noteServerDate('pas une date', Date.now(), Date.now());
    expect(gapToServer()).toBeLessThan(1000);
  });

  it('lit l’en-tête Date des réponses de Supabase', async () => {
    vi.setSystemTime(SERVER + HOUR);
    const response = new Response(null, { headers: { date: new Date(SERVER).toUTCString() } });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => response),
    );

    expect(await fetchWithServerClock('https://exemple.supabase.co/rest/v1/pieces')).toBe(response);
    expect(gapToServer()).toBeLessThan(1000);
  });
});
