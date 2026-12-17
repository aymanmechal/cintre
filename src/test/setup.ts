import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { createElement, type ComponentType } from 'react';
import { afterEach, beforeAll, vi } from 'vitest';

vi.mock('../shared/supabase/supabaseClient', () => ({
  isSupabaseConfigured: false,
  getSupabase: vi.fn(async () => null),
}));

// Les pages sont chargées à la demande. Ici on les charge toutes avant les tests,
// pour que le premier rendu de l'app soit complet, comme avant le découpage.
const pagesLoading = vi.hoisted(() => [] as Promise<unknown>[]);

vi.mock('../app/lazyPage', () => ({
  lazyPage<Props extends object>(
    load: () => Promise<Record<string, ComponentType<Props>>>,
    name: string,
  ) {
    let Page: ComponentType<Props> | undefined;
    pagesLoading.push(
      load().then((module) => {
        Page = module[name];
      }),
    );
    return function LoadedPage(props: Props) {
      if (!Page) throw new Error(`Page ${name} pas encore chargée`);
      return createElement(Page, props);
    };
  },
}));

beforeAll(() => Promise.all(pagesLoading));

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});

Object.defineProperty(window, 'scrollTo', { writable: true, value: () => {} });

Element.prototype.scrollIntoView = () => {};

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});
