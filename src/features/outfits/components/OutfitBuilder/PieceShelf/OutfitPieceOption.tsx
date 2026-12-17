import { CheckIcon } from '@phosphor-icons/react';
import type { WardrobeItem } from '../../../../../entities/piece/types/wardrobe';
import { PieceImage } from '../../../../../shared/ui/PieceImage/PieceImage';
import { OwnershipTag } from '../../OwnershipTag/OwnershipTag';
import styles from './OutfitPieceOption.module.css';

interface OutfitPieceOptionProps {
  item: WardrobeItem;
  isSelected: boolean;
  onToggle: (pieceId: number) => void;
}

export function OutfitPieceOption({ item, isSelected, onToggle }: OutfitPieceOptionProps) {
  const { piece } = item;

  return (
    <button
      className={styles.option}
      type="button"
      data-piece-type={piece.pieceType}
      aria-pressed={isSelected}
      onClick={() => onToggle(piece.id)}
    >
      <span className={styles.media}>
        <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
      </span>
      <span className={styles.tag}>
        <OwnershipTag status={item.status} />
      </span>
      <span className={styles.check}>
        <CheckIcon weight="bold" aria-hidden="true" />
      </span>
      <span className={styles.caption}>
        <span className={styles.title}>{piece.title}</span>
        {piece.brand && <span className={styles.brand}>{piece.brand}</span>}
      </span>
    </button>
  );
}
