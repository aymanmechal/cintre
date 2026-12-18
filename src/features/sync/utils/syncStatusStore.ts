import { SyncStatus } from '../constants/sync';

type Listener = () => void;

let currentStatus = SyncStatus.Off;
let lastSyncedAt: string | null = null;
const listeners = new Set<Listener>();

export function reportSyncStatus(status: SyncStatus): void {
  if (status === currentStatus) return;
  currentStatus = status;
  if (status === SyncStatus.Synced) lastSyncedAt = new Date().toISOString();
  listeners.forEach((listener) => listener());
}

export function getSyncStatus(): SyncStatus {
  return currentStatus;
}

// Heure de la dernière synchro réussie depuis l'ouverture de l'app, gardée en mémoire seulement.
export function getLastSyncedAt(): string | null {
  return lastSyncedAt;
}

export function subscribeToSyncStatus(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
