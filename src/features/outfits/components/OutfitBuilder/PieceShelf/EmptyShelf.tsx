import { CoatHangerIcon, PlusIcon } from '@phosphor-icons/react';
import {
  OUTFIT_SLOT_LABELS,
  type OutfitSlot,
} from '../../../../../entities/outfit/constants/outfits';
import { ROUTES } from '../../../../../shared/routes';
import { ButtonLink } from '../../../../../shared/ui/Button/ButtonLink';
import { ButtonSize } from '../../../../../shared/ui/Button/buttonStyle';
import styles from './EmptyShelf.module.css';

interface EmptyShelfProps {
  slot: OutfitSlot;
}

export function EmptyShelf({ slot }: EmptyShelfProps) {
  return (
    <div className={styles.empty}>
      <CoatHangerIcon className={styles.icon} weight="duotone" aria-hidden="true" />
      <p className={styles.message}>Rien dans « {OUTFIT_SLOT_LABELS[slot]} » pour l’instant.</p>
      <ButtonLink to={ROUTES.addPiece} size={ButtonSize.Small}>
        <PlusIcon aria-hidden="true" />
        Ajouter une pièce
      </ButtonLink>
    </div>
  );
}
