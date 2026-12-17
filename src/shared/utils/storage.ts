import { SaveStatus } from '../save/constants/save';
import { reportSaveStatus } from '../save/utils/saveStatusStore';

export function readJsonFromStorage(key: string): unknown {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue === null ? null : JSON.parse(storedValue);
  } catch {
    return null;
  }
}

export function readTextFromStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function tryWriteJsonToStorage(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function writeJsonToStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    reportSaveStatus(SaveStatus.Saved);
  } catch {
    reportSaveStatus(SaveStatus.Failed);
  }
}
