import { useSyncExternalStore } from 'react';
import type { SyncStatus } from '../constants/sync';
import { getLastSyncedAt, getSyncStatus, subscribeToSyncStatus } from '../utils/syncStatusStore';

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribeToSyncStatus, getSyncStatus);
}

export function useLastSyncedAt(): string | null {
  return useSyncExternalStore(subscribeToSyncStatus, getLastSyncedAt);
}
