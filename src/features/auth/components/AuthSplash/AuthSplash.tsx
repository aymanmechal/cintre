import { CircleNotchIcon } from '@phosphor-icons/react';
import { LogoMark } from '../../../../shared/ui/LogoMark/LogoMark';
import styles from './AuthSplash.module.css';

export function AuthSplash() {
  return (
    <div className={styles.splash} role="status">
      <p className={styles.wordmark}>
        <LogoMark className={styles.mark} />
        Cintré
      </p>
      <CircleNotchIcon className={styles.spinner} weight="bold" aria-label="Chargement" />
    </div>
  );
}
