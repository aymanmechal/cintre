import { useCallback, useEffect, useRef } from 'react';
import { useAuth } from '../../auth/context/useAuth';
import { SYNC_DELAY_MS, SyncStatus } from '../constants/sync';
import { fetchCloudUpdatedAt } from '../api/cloudApi';
import { pullChangedContent, pullOrUploadContent, uploadLocalContent } from '../utils/cloudSync';
import type { CloudContent } from '../types/sync';
import { keepSnapshot } from '../utils/snapshotStore';
import { losesRecords } from '../utils/snapshots';
import { getSyncStatus, reportSyncStatus } from '../utils/syncStatusStore';
import { EMPTY_CONTENT, useLocalContent } from './useLocalContent';

function runSync(task: Promise<void>, onDone: () => void = () => {}): void {
  reportSyncStatus(SyncStatus.Syncing);
  task
    .then(() => {
      reportSyncStatus(SyncStatus.Synced);
      onDone();
    })
    .catch(() => reportSyncStatus(SyncStatus.Failed));
}

export function useCloudSync(): void {
  const { user, hasSignedOut } = useAuth();
  const userId = user?.id ?? null;
  const { content, applyCloudContent } = useLocalContent();
  const contentRef = useRef(content);
  const hasSignedOutRef = useRef(hasSignedOut);
  const signedInUserIdRef = useRef<string | null>(null);
  const readyUserIdRef = useRef<string | null>(null);
  const knownVersionRef = useRef<string | null>(null);

  const rememberCloudVersion = useCallback((id: string) => {
    Promise.resolve()
      .then(() => fetchCloudUpdatedAt(id))
      .then((version) => {
        knownVersionRef.current = version;
      })
      .catch(() => {});
  }, []);

  const replaceLocalContent = useCallback(
    (ownerId: string, incoming: CloudContent) => {
      const local = contentRef.current;
      if (losesRecords(local, incoming)) keepSnapshot(ownerId, local, new Date());
      applyCloudContent(incoming);
    },
    [applyCloudContent],
  );

  useEffect(() => {
    contentRef.current = content;
    hasSignedOutRef.current = hasSignedOut;
  }, [content, hasSignedOut]);

  useEffect(() => {
    readyUserIdRef.current = null;
    if (userId === null) {
      const isSavedOnline = getSyncStatus() === SyncStatus.Synced;
      const wasSignedIn = signedInUserIdRef.current !== null;
      if (wasSignedIn && hasSignedOutRef.current && isSavedOnline) applyCloudContent(EMPTY_CONTENT);
      signedInUserIdRef.current = null;
      reportSyncStatus(SyncStatus.Off);
      return;
    }
    signedInUserIdRef.current = userId;
    const replaceWithCloud = (incoming: CloudContent) => replaceLocalContent(userId, incoming);
    runSync(pullOrUploadContent(userId, contentRef.current, replaceWithCloud), () => {
      readyUserIdRef.current = userId;
      rememberCloudVersion(userId);
    });
  }, [userId, applyCloudContent, replaceLocalContent, rememberCloudVersion]);

  useEffect(() => {
    if (userId === null) return;
    const replaceWithCloud = (incoming: CloudContent) => replaceLocalContent(userId, incoming);
    const pullWhenBack = () => {
      if (document.visibilityState !== 'visible' || readyUserIdRef.current !== userId) return;
      runSync(pullChangedContent(userId, knownVersionRef.current, replaceWithCloud), () =>
        rememberCloudVersion(userId),
      );
    };
    document.addEventListener('visibilitychange', pullWhenBack);
    window.addEventListener('focus', pullWhenBack);
    return () => {
      document.removeEventListener('visibilitychange', pullWhenBack);
      window.removeEventListener('focus', pullWhenBack);
    };
  }, [userId, replaceLocalContent, rememberCloudVersion]);

  useEffect(() => {
    if (userId === null || readyUserIdRef.current !== userId) return;
    const timer = setTimeout(
      () => runSync(uploadLocalContent(userId, content), () => rememberCloudVersion(userId)),
      SYNC_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [userId, content, rememberCloudVersion]);
}
