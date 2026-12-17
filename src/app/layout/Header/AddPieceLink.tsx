import { PlusIcon } from '@phosphor-icons/react';
import { ROUTES } from '../../../shared/routes';
import { ButtonLink } from '../../../shared/ui/Button/ButtonLink';
import { ButtonVariant } from '../../../shared/ui/Button/buttonStyle';
import styles from './AddPieceLink.module.css';

export function AddPieceLink() {
  return (
    <ButtonLink variant={ButtonVariant.Primary} to={ROUTES.addPiece} className={styles.link}>
      <PlusIcon weight="bold" aria-hidden="true" />
      <span>
        Ajouter<span className={styles.long}> une pièce</span>
      </span>
    </ButtonLink>
  );
}
