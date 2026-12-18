import { CloudCheckIcon, CloudSlashIcon, SignInIcon } from '@phosphor-icons/react';
import { ROUTES } from '../../../../shared/routes';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import { AuthStatus } from '../../../auth/constants/auth';
import { useAuth } from '../../../auth/context/useAuth';
import { usePendingChangeCount } from '../../hooks/usePendingChangeCount';
import { useLastSyncedAt } from '../../hooks/useSyncStatus';
import { formatPendingChanges } from '../../utils/dataStatus';
import { formatSavedAt } from '../../utils/snapshots';
import { SyncStatusText } from '../SyncStatusText/SyncStatusText';
import { DataStatusCard } from '../DataStatusCard/DataStatusCard';
import styles from './SyncStateCard.module.css';

function SyncStateContent() {
  const auth = useAuth();
  const lastSyncedAt = useLastSyncedAt();
  const pendingCount = usePendingChangeCount(auth.user?.id ?? null);

  if (!auth.isAvailable) {
    return (
      <>
        <p className={styles.lead}>Tout reste sur cet appareil.</p>
        <p>Il n’y a pas de compte en ligne pour l’instant : rien n’est envoyé ailleurs.</p>
      </>
    );
  }
  if (auth.status === AuthStatus.Loading) return <p>Un instant…</p>;
  if (!auth.user) {
    return (
      <>
        <p className={styles.lead}>Tu n’es pas connecté·e : tout reste sur cet appareil.</p>
        <p>Connecte-toi pour garder une copie en ligne et retrouver ta garde-robe partout.</p>
        <ButtonLink to={ROUTES.account} size={ButtonSize.Small}>
          <SignInIcon aria-hidden="true" />
          Me connecter
        </ButtonLink>
      </>
    );
  }
  return (
    <>
      <p className={styles.lead}>Connecté·e avec {auth.user.email}</p>
      <p className={styles.status} role="status">
        <SyncStatusText />
      </p>
      {lastSyncedAt && <p>Dernière synchro réussie le {formatSavedAt(lastSyncedAt)}.</p>}
      {pendingCount > 0 && <p>{formatPendingChanges(pendingCount)}</p>}
    </>
  );
}

export function SyncStateCard() {
  const { user } = useAuth();

  return (
    <DataStatusCard icon={user ? CloudCheckIcon : CloudSlashIcon} title="Synchro">
      <SyncStateContent />
    </DataStatusCard>
  );
}
