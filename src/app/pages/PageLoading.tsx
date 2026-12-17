import { CircleNotchIcon } from '@phosphor-icons/react';
import styles from './PageLoading.module.css';

export function PageLoading() {
  return (
    <p className={styles.loading} role="status">
      <CircleNotchIcon className={styles.spinner} weight="bold" aria-hidden="true" />
      Chargement…
    </p>
  );
}
