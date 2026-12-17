import { TASTES_STORAGE_KEY } from '../constants/tastes';
import type { Tastes } from '../types/tastes';
import { parseTastes } from './tastes';
import { readTextFromStorage, writeJsonToStorage } from '../../../shared/utils/storage';

type Listener = () => void;

const listeners = new Set<Listener>();

// Les goûts tels qu'écrits : le même texte tant qu'ils ne changent pas (useSyncExternalStore).
export function readStoredTastesText(): string | null {
  return readTextFromStorage(TASTES_STORAGE_KEY);
}

export function parseStoredTastes(text: string | null): Tastes {
  try {
    return parseTastes(text === null ? null : JSON.parse(text));
  } catch {
    return parseTastes(null);
  }
}

export function readStoredTastes(): Tastes {
  return parseStoredTastes(readStoredTastesText());
}

export function saveTastes(tastes: Tastes): void {
  writeJsonToStorage(TASTES_STORAGE_KEY, tastes);
  listeners.forEach((listener) => listener());
}

export function subscribeToTastes(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
