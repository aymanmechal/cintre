import { ClockCounterClockwiseIcon, LifebuoyIcon, TrashIcon } from '@phosphor-icons/react';
import { TRASH_RETENTION_DAYS } from '../../../../entities/piece/constants/wardrobe';
import { ROUTES } from '../../../../shared/routes';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import { useAuth } from '../../../auth/context/useAuth';
import { useSnapshotRecovery } from '../../hooks/useSnapshotRecovery';
import { formatSnapshotCount } from '../../utils/dataStatus';
import { DataStatusCard } from '../DataStatusCard/DataStatusCard';
import styles from './SafetyNetsCard.module.css';

function SnapshotsNet() {
  const snapshotCount = useSnapshotRecovery().recoverable.length;

  if (snapshotCount === 0) {
    return (
      <>
        <p className={styles.lead}>Aucune donnée mise de côté</p>
        <p>
          Si une synchro fait disparaître des pièces, des tenues ou des jours, Cintré en garde une
          copie sur cet appareil.
        </p>
      </>
    );
  }
  return (
    <>
      <p className={styles.lead}>{formatSnapshotCount(snapshotCount)}</p>
      <p>Ce qu’une synchro a fait disparaître est gardé ici. Récupérer n’enlève rien.</p>
      <ButtonLink to={ROUTES.account} size={ButtonSize.Small}>
        <ClockCounterClockwiseIcon aria-hidden="true" />
        Récupérer dans Mon compte
      </ButtonLink>
    </>
  );
}

export function SafetyNetsCard() {
  const { isAvailable } = useAuth();

  return (
    <DataStatusCard icon={LifebuoyIcon} title="Filets de sécurité">
      <ul className={styles.list}>
        {isAvailable && (
          <li className={styles.item}>
            <SnapshotsNet />
          </li>
        )}
        <li className={styles.item}>
          <p className={styles.lead}>
            Corbeille : {TRASH_RETENTION_DAYS} jours pour changer d’avis
          </p>
          <p>
            Une pièce ou une tenue supprimée y reste {TRASH_RETENTION_DAYS} jours. Tu peux la
            remettre en un geste.
          </p>
          <ButtonLink to={ROUTES.trash} size={ButtonSize.Small}>
            <TrashIcon aria-hidden="true" />
            Ouvrir la corbeille
          </ButtonLink>
        </li>
      </ul>
    </DataStatusCard>
  );
}
