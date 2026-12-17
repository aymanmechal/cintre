import { useCallback, useEffect, useRef } from 'react';
import { serverNow } from '../../../shared/supabase/serverClock';
import { useAuth } from '../../auth/context/useAuth';
import { SYNC_DELAY_MS, SyncStatus } from '../constants/sync';
import type { CloudContent } from '../types/sync';
import { syncRows } from '../utils/rowSync';
import { keepSnapshot } from '../utils/snapshotStore';
import { losesRecords } from '../utils/snapshots';
import { clearSyncState, notePendingChanges } from '../utils/syncStateStore';
import { getSyncStatus, reportSyncStatus } from '../utils/syncStatusStore';
import { EMPTY_CONTENT, useLocalContent } from './useLocalContent';

export function useCloudSync(): void {
  const { user, hasSignedOut } = useAuth();
  const userId = user?.id ?? null;
  const { content, applyCloudContent } = useLocalContent();
  const contentRef = useRef(content);
  const hasSignedOutRef = useRef(hasSignedOut);
  const signedInUserIdRef = useRef<string | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const queuedUserIdRef = useRef<string | null>(null);
  const applyRef = useRef(applyCloudContent);

  useEffect(() => {
    contentRef.current = content;
    hasSignedOutRef.current = hasSignedOut;
    applyRef.current = applyCloudContent;
  }, [content, hasSignedOut, applyCloudContent]);

  // Une synchro à la fois : la suivante attend la fin de la précédente, et une seule attend.
  const runSync = useCallback(function run(ownerId: string): void {
    if (queuedUserIdRef.current === ownerId) return;
    const target = {
      readLocal: () => contentRef.current,
      apply: (incoming: CloudContent) => {
        if (losesRecords(contentRef.current, incoming)) {
          keepSnapshot(ownerId, contentRef.current, new Date());
        }
        applyRef.current(incoming);
      },
    };
    queuedUserIdRef.current = ownerId;
    queueRef.current = queueRef.current.then(async () => {
      queuedUserIdRef.current = null;
      if (signedInUserIdRef.current !== ownerId) return;
      reportSyncStatus(SyncStatus.Syncing);
      try {
        if (await syncRows(ownerId, target)) reportSyncStatus(SyncStatus.Synced);
        else run(ownerId);
      } catch {
        reportSyncStatus(SyncStatus.Failed);
      }
    });
  }, []);

  useEffect(() => {
    if (userId === null) {
      const isSavedOnline = getSyncStatus() === SyncStatus.Synced;
      const wasSignedIn = signedInUserIdRef.current !== null;
      if (wasSignedIn && hasSignedOutRef.current && isSavedOnline) {
        applyRef.current(EMPTY_CONTENT);
        clearSyncState();
      }
      signedInUserIdRef.current = null;
      reportSyncStatus(SyncStatus.Off);
      return;
    }
    signedInUserIdRef.current = userId;
    runSync(userId);
  }, [userId, runSync]);

  useEffect(() => {
    if (userId === null) return;
    const syncWhenBack = () => {
      if (document.visibilityState === 'visible') runSync(userId);
    };
    document.addEventListener('visibilitychange', syncWhenBack);
    window.addEventListener('focus', syncWhenBack);
    return () => {
      document.removeEventListener('visibilitychange', syncWhenBack);
      window.removeEventListener('focus', syncWhenBack);
    };
  }, [userId, runSync]);

  useEffect(() => {
    if (userId === null || !notePendingChanges(userId, content, serverNow())) return;
    const timer = setTimeout(() => runSync(userId), SYNC_DELAY_MS);
    return () => clearTimeout(timer);
  }, [userId, content, runSync]);
}
