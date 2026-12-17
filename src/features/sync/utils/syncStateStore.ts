import { isRecord } from '../../../shared/utils/isRecord';
import { readJsonFromStorage, tryWriteJsonToStorage } from '../../../shared/utils/storage';
import { SYNC_STATE_STORAGE_KEY } from '../constants/sync';
import type { CloudContent, SyncState } from '../types/sync';
import { readLocalRecords, recordFingerprint, recordKey } from './syncRecords';

function isStringMap(value: unknown): value is Record<string, string> {
  return isRecord(value) && Object.values(value).every((entry) => typeof entry === 'string');
}

// L'état de synchro du compte, ou null s'il n'y en a pas encore sur cet appareil.
export function loadSyncState(userId: string): SyncState | null {
  const value = readJsonFromStorage(SYNC_STATE_STORAGE_KEY);
  if (!isRecord(value) || value.userId !== userId) return null;
  if (!isStringMap(value.shadow) || !isStringMap(value.pending)) return null;
  return {
    userId,
    shadow: value.shadow,
    pending: value.pending,
    mirror: typeof value.mirror === 'string' ? value.mirror : null,
  };
}

export function saveSyncState(state: SyncState): void {
  tryWriteJsonToStorage(SYNC_STATE_STORAGE_KEY, state);
}

export function clearSyncState(): void {
  try {
    localStorage.removeItem(SYNC_STATE_STORAGE_KEY);
  } catch {
    // Rien à effacer si le stockage est inaccessible.
  }
}

// Note l'heure des changements locaux pas encore envoyés. Renvoie true s'il y en a.
export function notePendingChanges(userId: string, content: CloudContent, now: Date): boolean {
  const state = loadSyncState(userId);
  if (!state) return false;
  const prints = new Map(
    readLocalRecords(content).map((record) => [recordKey(record), recordFingerprint(record)]),
  );
  const pending: Record<string, string> = {};
  for (const key of new Set([...prints.keys(), ...Object.keys(state.shadow)])) {
    if (prints.get(key) !== state.shadow[key])
      pending[key] = state.pending[key] ?? now.toISOString();
  }
  saveSyncState({ ...state, pending });
  return Object.keys(pending).length > 0;
}
