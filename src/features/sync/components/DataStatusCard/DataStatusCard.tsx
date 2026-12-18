import type { Icon } from '@phosphor-icons/react';
import { useId, type ReactNode } from 'react';
import styles from './DataStatusCard.module.css';

interface DataStatusCardProps {
  icon: Icon;
  title: string;
  children: ReactNode;
}

export function DataStatusCard({ icon: Icon, title, children }: DataStatusCardProps) {
  const titleId = useId();

  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <div className={styles.head}>
        <span className={styles.icon}>
          <Icon aria-hidden="true" />
        </span>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
