import { ArrowCounterClockwiseIcon, ClockCounterClockwiseIcon } from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import { useSnapshotRecovery } from '../../hooks/useSnapshotRecovery';
import { formatRecordCounts, formatSavedAt } from '../../utils/snapshots';
import styles from './SnapshotRecovery.module.css';

export function SnapshotRecovery() {
  const { recoverable, recover } = useSnapshotRecovery();

  if (recoverable.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="snapshot-recovery-title">
      <h2 id="snapshot-recovery-title" className={styles.title}>
        Données mises de côté
      </h2>
      <p className={styles.text}>
        Quand la version en ligne remplace celle de cet appareil, Cintré garde ici ce qui allait
        disparaître. Récupérer ajoute ce qui manque, sans rien enlever. Ces copies restent sur cet
        appareil, même après une déconnexion.
      </p>
      <ul className={styles.list}>
        {recoverable.map(({ snapshot, missing }) => (
          <li key={snapshot.id} className={styles.item}>
            <span className={styles.icon}>
              <ClockCounterClockwiseIcon aria-hidden="true" />
            </span>
            <div className={styles.details}>
              <p className={styles.counts}>{formatRecordCounts(missing)}</p>
              <p className={styles.date}>Mis de côté le {formatSavedAt(snapshot.savedAt)}</p>
            </div>
            <Button size={ButtonSize.Small} onClick={() => recover(snapshot)}>
              <ArrowCounterClockwiseIcon aria-hidden="true" />
              Récupérer
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
