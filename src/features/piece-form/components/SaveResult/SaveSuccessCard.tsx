import { CheckCircleIcon } from '@phosphor-icons/react';
import { useRevealOnMount } from '../../../../shared/hooks/useRevealOnMount';
import { ROUTES } from '../../../../shared/routes';
import type { Piece } from '../../../../entities/piece/types/piece';
import { formatBrand, formatPrice } from '../../../../shared/utils/format';
import { ButtonLink } from '../../../../shared/ui/Button/ButtonLink';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import styles from './SaveSuccessCard.module.css';

interface SaveSuccessCardProps {
  title: string;
  piece: Piece;
}

export function SaveSuccessCard({ title, piece }: SaveSuccessCardProps) {
  const cardRef = useRevealOnMount<HTMLDivElement>();

  return (
    <div ref={cardRef} className={styles.card} role="status">
      <CheckCircleIcon className={styles.icon} weight="fill" aria-hidden="true" />
      <div className={styles.text}>
        <p className={styles.title}>{title}</p>
        <p className={styles.piece}>
          {piece.title} · {formatBrand(piece.brand)} · {formatPrice(piece.price)}
        </p>
        <ButtonLink to={ROUTES.wardrobe} size={ButtonSize.Small} className={styles.link}>
          Voir ma garde-robe
        </ButtonLink>
      </div>
    </div>
  );
}
