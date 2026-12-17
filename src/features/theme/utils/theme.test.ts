import { afterEach, describe, expect, it, vi } from 'vitest';
import { Theme } from '../constants/theme';
import {
  applyThemeToDocument,
  getOppositeTheme,
  getSystemTheme,
  loadStoredTheme,
  saveTheme,
} from './theme';

const KEY = 'test.theme';

function mockSystemPrefersDark(prefersDark: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: prefersDark }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadStoredTheme', () => {
  it('reprend le thème sauvegardé', () => {
    saveTheme(KEY, Theme.Dark);
    expect(loadStoredTheme(KEY)).toBe(Theme.Dark);
  });

  it("ne rend rien quand aucun thème n'est sauvegardé", () => {
    expect(loadStoredTheme(KEY)).toBeNull();
  });

  it('ignore une valeur sauvegardée invalide', () => {
    localStorage.setItem(KEY, JSON.stringify('violet'));
    expect(loadStoredTheme(KEY)).toBeNull();
  });
});

describe('getSystemTheme', () => {
  it("suit l'appareil en sombre", () => {
    mockSystemPrefersDark(true);
    expect(getSystemTheme()).toBe(Theme.Dark);
  });

  it("suit l'appareil en clair", () => {
    mockSystemPrefersDark(false);
    expect(getSystemTheme()).toBe(Theme.Light);
  });
});

describe('autres fonctions', () => {
  it('inverse le thème', () => {
    expect(getOppositeTheme(Theme.Light)).toBe(Theme.Dark);
    expect(getOppositeTheme(Theme.Dark)).toBe(Theme.Light);
  });

  it('applique le thème sur le document', () => {
    applyThemeToDocument(Theme.Dark);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
