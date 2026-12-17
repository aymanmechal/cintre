import type { ReactNode } from 'react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import type { AuthUser } from '../../types/auth';
import styles from './AccountSummary.module.css';

interface AccountSummaryProps {
  user: AuthUser;
  syncStatus: ReactNode;
  onSignOut: () => void;
}

export function AccountSummary({ user, syncStatus, onSignOut }: AccountSummaryProps) {
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>Salut {user.nickname || 'toi'} 👋</h2>
      <p className={styles.email}>{user.email}</p>
      <p className={styles.sync} role="status">
        {syncStatus}
      </p>
      <p className={styles.email}>
        En te déconnectant, ta garde-robe quitte ce téléphone mais reste en ligne.
      </p>
      <Button variant={ButtonVariant.Quiet} onClick={onSignOut}>
        Me déconnecter
      </Button>
    </article>
  );
}
