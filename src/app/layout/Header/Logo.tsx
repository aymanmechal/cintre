import { Link } from 'react-router';
import { ROUTES } from '../../../shared/routes';
import { LogoMark } from '../../../shared/ui/LogoMark/LogoMark';
import styles from './Logo.module.css';

export function Logo() {
  return (
    <Link className={styles.logo} to={ROUTES.home} aria-label="Cintré, retour à l'accueil">
      <LogoMark className={styles.mark} />
      <span>Cintré</span>
    </Link>
  );
}
