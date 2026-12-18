import { useSyncExternalStore } from 'react';
import { countPendingChanges } from '../utils/dataStatus';
import { loadSyncState } from '../utils/syncStateStore';
import { subscribeToSyncStatus } from '../utils/syncStatusStore';

export function usePendingChangeCount(userId: string | null): number {
  return useSyncExternalStore(subscribeToSyncStatus, () =>
    userId === null ? 0 : countPendingChanges(loadSyncState(userId)),
  );
}
