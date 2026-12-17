import { readTextFromStorage, tryWriteJsonToStorage } from '../../../shared/utils/storage';
import { SNAPSHOTS_STORAGE_KEY } from '../constants/snapshots';
import type { Snapshot } from '../types/snapshot';
import type { CloudContent } from '../types/sync';
import { addSnapshot, parseSnapshotsText, toStoredSnapshot } from './snapshots';

type Listener = () => void;

const listeners = new Set<Listener>();
let cachedText: string | null = null;
let cachedSnapshots: Snapshot[] = [];

export function getSnapshots(): Snapshot[] {
  const text = readTextFromStorage(SNAPSHOTS_STORAGE_KEY);
  if (text !== cachedText) {
    cachedText = text;
    cachedSnapshots = parseSnapshotsText(text);
  }
  return cachedSnapshots;
}

function saveAsManyAsFit(snapshots: readonly Snapshot[]): void {
  for (let kept = snapshots; kept.length > 0; kept = kept.slice(0, -1)) {
    if (tryWriteJsonToStorage(SNAPSHOTS_STORAGE_KEY, kept.map(toStoredSnapshot))) return;
  }
}

export function keepSnapshot(userId: string, content: CloudContent, now: Date): void {
  const snapshot = { id: crypto.randomUUID(), userId, savedAt: now.toISOString(), content };
  saveAsManyAsFit(addSnapshot(getSnapshots(), snapshot));
  listeners.forEach((listener) => listener());
}

export function subscribeToSnapshots(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
