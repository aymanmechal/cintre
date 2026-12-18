import { CheckCircleIcon, HardDrivesIcon, ShieldCheckIcon } from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { FormFeedback } from '../../../../shared/ui/FormFeedback/FormFeedback';
import { FeedbackTone } from '../../../../shared/ui/FormFeedback/feedbackTone';
import { PersistRequest } from '../../constants/dataStatus';
import { useDeviceStorage } from '../../hooks/useDeviceStorage';
import { formatStorageSize } from '../../utils/dataStatus';
import { DataStatusCard } from '../DataStatusCard/DataStatusCard';
import styles from './DeviceStorageCard.module.css';

export function DeviceStorageCard() {
  const { usage, isPersisted, canAskPersistence, persistRequest, askPersistence } =
    useDeviceStorage();

  if (usage === null && isPersisted === null) return null;

  return (
    <DataStatusCard icon={HardDrivesIcon} title="Place sur l’appareil">
      {usage !== null && (
        <p>L’app et tes données occupent environ {formatStorageSize(usage)} sur cet appareil.</p>
      )}
      {isPersisted === true && (
        <>
          <p className={styles.lead}>
            <CheckCircleIcon className={styles.safe} weight="fill" aria-hidden="true" />
            Données protégées
          </p>
          <p>Le navigateur ne les effacera pas tout seul, même s’il manque de place.</p>
        </>
      )}
      {isPersisted === false && (
        <>
          <p className={styles.lead}>Données pas encore protégées</p>
          <p>
            Si l’appareil manque de place, le navigateur peut effacer les données des sites. Une
            garde-robe synchronisée reste en ligne.
          </p>
          {canAskPersistence && (
            <Button variant={ButtonVariant.Primary} onClick={askPersistence}>
              <ShieldCheckIcon aria-hidden="true" />
              Protéger mes données sur cet appareil
            </Button>
          )}
        </>
      )}
      {persistRequest === PersistRequest.Granted && (
        <FormFeedback tone={FeedbackTone.Success}>
          C’est fait : le navigateur gardera tes données.
        </FormFeedback>
      )}
      {persistRequest === PersistRequest.Refused && (
        <p role="status">
          Le navigateur a refusé pour l’instant. Ajoute Cintré à l’écran d’accueil, puis réessaie.
        </p>
      )}
    </DataStatusCard>
  );
}
