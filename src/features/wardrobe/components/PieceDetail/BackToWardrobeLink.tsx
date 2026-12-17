import { CaretLeftIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { ROUTES } from '../../../../shared/routes';
import styles from './BackToWardrobeLink.module.css';

export function BackToWardrobeLink() {
  return (
    <Link className={styles.back} to={ROUTES.wardrobe}>
      <CaretLeftIcon aria-hidden="true" />
      Ma garde-robe
    </Link>
  );
}
