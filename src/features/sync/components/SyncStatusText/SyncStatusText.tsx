import { ArrowsClockwiseIcon, CloudCheckIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { SYNC_STATUS_MESSAGES, SyncStatus } from '../../constants/sync';
import { useSyncStatus } from '../../hooks/useSyncStatus';
import styles from './SyncStatusText.module.css';

const STATUS_ICONS = {
  [SyncStatus.Syncing]: ArrowsClockwiseIcon,
  [SyncStatus.Synced]: CloudCheckIcon,
  [SyncStatus.Failed]: WarningCircleIcon,
};

export function SyncStatusText() {
  const status = useSyncStatus();

  if (status === SyncStatus.Off) return null;
  const Icon = STATUS_ICONS[status];

  return (
    <span className={`${styles.status} ${styles[status]}`}>
      <Icon className={styles.icon} weight="bold" aria-hidden="true" />
      {SYNC_STATUS_MESSAGES[status]}
    </span>
  );
}
