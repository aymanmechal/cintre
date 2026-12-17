import type { Icon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import styles from './BackupCard.module.css';

interface BackupCardProps {
  icon: Icon;
  title: string;
  message: string;
  children: ReactNode;
}

export function BackupCard({ icon: Icon, title, message, children }: BackupCardProps) {
  return (
    <article className={styles.card}>
      <span className={styles.icon}>
        <Icon aria-hidden="true" />
      </span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.message}>{message}</p>
      <div className={styles.action}>{children}</div>
    </article>
  );
}
