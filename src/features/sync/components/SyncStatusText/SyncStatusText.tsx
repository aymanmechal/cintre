import { SYNC_STATUS_MESSAGES } from '../../constants/sync';
import { useSyncStatus } from '../../hooks/useSyncStatus';

export function SyncStatusText() {
  return SYNC_STATUS_MESSAGES[useSyncStatus()];
}
