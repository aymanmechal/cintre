import { DEPENDENCE_ICONS, DEPENDENCE_MESSAGES } from '../../constants/dependence';
import { useDependence } from '../../hooks/useDependence';
import styles from './DependenceCard.module.css';

export function DependenceCard() {
  const dependence = useDependence();
  if (dependence === null) return null;
  const LevelIcon = DEPENDENCE_ICONS[dependence.level];

  return (
    <section className={styles.card} aria-labelledby="dependence-title">
      <h2 id="dependence-title" className={styles.title}>
        Toujours les mêmes ?
      </h2>
      <p className={styles.message}>
        <span className={styles.icon}>
          <LevelIcon weight="duotone" aria-hidden="true" />
        </span>
        {DEPENDENCE_MESSAGES[dependence.level]}
      </p>
      <div className={styles.share}>
        <span className={styles.value}>{dependence.topShare} %</span>
        <p className={styles.detail}>
          de tes ports pour tes 3 pièces préférées :{' '}
          {dependence.topPieces.map((stat) => stat.item.piece.title).join(', ')}.
        </p>
        <span className={styles.bar} aria-hidden="true">
          <span style={{ width: `${dependence.topShare}%` }} />
        </span>
      </div>
    </section>
  );
}
