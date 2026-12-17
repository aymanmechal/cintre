import { SparkleIcon } from '@phosphor-icons/react';
import { AppFeature } from '../../../../shared/constants/features';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize, ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { isFeatureVisible } from '../../../../shared/utils/featureFlags';
import { useDemoMode } from '../../hooks/useDemoMode';
import styles from './DemoModeCard.module.css';

export function DemoModeCard() {
  const { canStartDemo, isDemoActive, startDemo, stopDemo } = useDemoMode();

  if (!isFeatureVisible(AppFeature.Demo)) return null;
  if (!isDemoActive && !canStartDemo) return null;

  return (
    <section className={styles.card} aria-label="Mode démo">
      <SparkleIcon className={styles.icon} weight="duotone" aria-hidden="true" />
      {isDemoActive ? (
        <>
          <p className={styles.text}>Tu explores la garde-robe de démo.</p>
          <Button variant={ButtonVariant.Quiet} size={ButtonSize.Small} onClick={stopDemo}>
            Retirer la démo
          </Button>
        </>
      ) : (
        <>
          <p className={styles.text}>
            Pas encore de pièces ? Découvre Cintré avec une garde-robe fictive.
          </p>
          <Button size={ButtonSize.Small} onClick={startDemo}>
            Essayer avec une démo
          </Button>
        </>
      )}
    </section>
  );
}
