import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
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
            <div>
              <p className={styles.counts}>{formatRecordCounts(missing)}</p>
              <p className={styles.text}>Mis de côté le {formatSavedAt(snapshot.savedAt)}</p>
            </div>
            <Button variant={ButtonVariant.Primary} onClick={() => recover(snapshot)}>
              Récupérer
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
