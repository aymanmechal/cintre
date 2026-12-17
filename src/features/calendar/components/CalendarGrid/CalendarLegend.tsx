import styles from './CalendarLegend.module.css';

export function CalendarLegend() {
  return (
    <p className={styles.legend}>
      <span className={styles.item}>
        <span className={styles.worn} aria-hidden="true" />
        Tenue portée
      </span>
      <span className={styles.item}>
        <span className={styles.planned} aria-hidden="true" />
        Tenue prévue
      </span>
    </p>
  );
}
