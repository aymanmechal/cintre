import { afterEach, describe, expect, it, vi } from 'vitest';
import { SyncStatus } from '../constants/sync';
import { getLastSyncedAt, reportSyncStatus } from './syncStatusStore';

describe('getLastSyncedAt', () => {
  afterEach(() => {
    vi.useRealTimers();
    reportSyncStatus(SyncStatus.Off);
  });

  it('garde l’heure de la dernière synchro réussie', () => {
    vi.useFakeTimers({ now: new Date('2026-12-18T10:00:00.000Z') });
    reportSyncStatus(SyncStatus.Syncing);
    reportSyncStatus(SyncStatus.Synced);
    vi.setSystemTime(new Date('2026-12-18T11:00:00.000Z'));
    reportSyncStatus(SyncStatus.Syncing);
    reportSyncStatus(SyncStatus.Failed);

    expect(getLastSyncedAt()).toBe('2026-12-18T10:00:00.000Z');
  });
});
