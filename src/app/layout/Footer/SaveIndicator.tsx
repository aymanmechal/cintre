import { SAVE_STATUS_MESSAGES, SaveStatus } from '../../../shared/save/constants/save';
import { useSaveStatus } from '../../../shared/save/hooks/useSaveStatus';
import styles from './Footer.module.css';

export function SaveIndicator() {
  const status = useSaveStatus();
  const failed = status === SaveStatus.Failed;

  return (
    <p className={failed ? styles.saveFailed : styles.save} aria-live="polite">
      {status !== SaveStatus.Waiting && <span className={styles.dot} aria-hidden="true" />}
      {SAVE_STATUS_MESSAGES[status]}
    </p>
  );
}
