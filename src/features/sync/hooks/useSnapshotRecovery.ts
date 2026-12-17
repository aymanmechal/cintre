import { useMemo, useSyncExternalStore } from 'react';
import { useAuth } from '../../auth/context/useAuth';
import type { RecoverableSnapshot, Snapshot } from '../types/snapshot';
import { getSnapshots, subscribeToSnapshots } from '../utils/snapshotStore';
import {
  countMissingRecords,
  hasRecords,
  mergeMissingRecords,
  selectUserSnapshots,
} from '../utils/snapshots';
import { useLocalContent } from './useLocalContent';

export interface SnapshotRecoveryState {
  recoverable: RecoverableSnapshot[];
  recover: (snapshot: Snapshot) => void;
}

export function useSnapshotRecovery(): SnapshotRecoveryState {
  const snapshots = useSyncExternalStore(subscribeToSnapshots, getSnapshots);
  const userId = useAuth().user?.id ?? null;
  const { content, applyCloudContent } = useLocalContent();

  const recoverable = useMemo(
    () =>
      selectUserSnapshots(snapshots, userId)
        .map((snapshot) => ({ snapshot, missing: countMissingRecords(content, snapshot.content) }))
        .filter(({ missing }) => hasRecords(missing)),
    [snapshots, userId, content],
  );

  return {
    recoverable,
    recover: (snapshot) => applyCloudContent(mergeMissingRecords(content, snapshot.content)),
  };
}
