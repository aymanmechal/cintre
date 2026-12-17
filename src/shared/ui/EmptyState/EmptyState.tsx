import type { Icon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon: Icon;
  title: string;
  message: string;
  action?: ReactNode;
  headingLevel?: 1 | 2;
}

export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
  headingLevel = 2,
}: EmptyStateProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';

  return (
    <div className={styles.empty}>
      <Icon className={styles.icon} weight="duotone" aria-hidden="true" />
      <Heading className={styles.title}>{title}</Heading>
      <p className={styles.message}>{message}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
