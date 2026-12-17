import { SaveIndicator } from './SaveIndicator';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>Cintré · ta garde-robe, enfin visible.</p>
      <SaveIndicator />
    </footer>
  );
}
