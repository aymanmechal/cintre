import { CircleNotchIcon, CloudSlashIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { EmptyState } from '../../../shared/ui/EmptyState/EmptyState';
import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';
import { formatPageTitle } from '../../../shared/utils/format';
import { AccountForm } from '../components/AccountForm/AccountForm';
import { AccountSummary } from '../components/AccountSummary/AccountSummary';
import { AuthStatus } from '../constants/auth';
import { useAuth } from '../context/useAuth';
import styles from './AccountPage.module.css';

interface AccountPageProps {
  syncStatus: ReactNode;
  snapshotRecovery: ReactNode;
}

function AccountContent({ syncStatus }: Pick<AccountPageProps, 'syncStatus'>) {
  const auth = useAuth();

  if (!auth.isAvailable) {
    return (
      <EmptyState
        icon={CloudSlashIcon}
        title="Pas de compte pour l’instant"
        message="La synchronisation n’est pas encore configurée."
      />
    );
  }
  if (auth.status === AuthStatus.Loading) {
    return (
      <p className={styles.loading} role="status">
        <CircleNotchIcon className={styles.spinner} weight="bold" aria-hidden="true" />
        Un instant…
      </p>
    );
  }
  if (auth.user) {
    return (
      <AccountSummary
        user={auth.user}
        syncStatus={syncStatus}
        onSignOut={() => void auth.signOut()}
      />
    );
  }
  return <AccountForm />;
}

export function AccountPage({ syncStatus, snapshotRecovery }: AccountPageProps) {
  return (
    <section>
      <title>{formatPageTitle('Mon compte')}</title>
      <PageHeader
        title="Mon compte"
        subtitle="Connecte-toi une fois et retrouve ta garde-robe sur tous tes appareils."
      />
      <div className={styles.content}>
        <AccountContent syncStatus={syncStatus} />
        {snapshotRecovery}
      </div>
    </section>
  );
}
