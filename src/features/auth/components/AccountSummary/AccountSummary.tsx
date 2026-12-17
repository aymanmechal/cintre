import { SignOutIcon, UserCircleIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Button } from '../../../../shared/ui/Button/Button';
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
      <div className={styles.head}>
        <span className={styles.avatar}>
          <UserCircleIcon aria-hidden="true" />
        </span>
        <div className={styles.identity}>
          <h2 className={styles.title}>Salut {user.nickname || 'toi'}</h2>
          <p className={styles.email}>{user.email}</p>
        </div>
      </div>
      <p className={styles.sync} role="status">
        {syncStatus}
      </p>
      <div className={styles.signOut}>
        <p className={styles.note}>
          En te déconnectant, ta garde-robe quitte ce téléphone mais reste en ligne.
        </p>
        <Button onClick={onSignOut}>
          <SignOutIcon aria-hidden="true" />
          Me déconnecter
        </Button>
      </div>
    </article>
  );
}
