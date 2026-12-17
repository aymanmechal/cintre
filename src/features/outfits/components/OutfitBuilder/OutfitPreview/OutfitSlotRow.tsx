import { PlusIcon } from '@phosphor-icons/react';
import {
  OUTFIT_SLOT_LABELS,
  OUTFIT_SLOT_PROMPTS,
  type OutfitSlot,
} from '../../../../../entities/outfit/constants/outfits';
import type { WardrobeItem } from '../../../../../entities/piece/types/wardrobe';
import { PieceImage } from '../../../../../shared/ui/PieceImage/PieceImage';
import { OwnershipTag } from '../../OwnershipTag/OwnershipTag';
import { ClearSlotButton } from './ClearSlotButton';
import styles from './OutfitSlotRow.module.css';

interface OutfitSlotRowProps {
  slot: OutfitSlot;
  item: WardrobeItem | undefined;
  isActive: boolean;
  onSelect: (slot: OutfitSlot) => void;
  onClear: (slot: OutfitSlot, pieceId: number) => void;
}

export function OutfitSlotRow({ slot, item, isActive, onSelect, onClear }: OutfitSlotRowProps) {
  return (
    <div className={styles.row} data-piece-type={item?.piece.pieceType}>
      <button
        type="button"
        className={styles.select}
        aria-pressed={isActive}
        onClick={() => onSelect(slot)}
      >
        {item ? (
          <span className={styles.media}>
            <PieceImage imageUrl={item.piece.thumbnail} photoId={item.piece.photoId} />
          </span>
        ) : (
          <span className={`${styles.media} ${styles.empty}`}>
            <PlusIcon aria-hidden="true" />
          </span>
        )}
        <span className={styles.text}>
          <span className={styles.label}>
            {OUTFIT_SLOT_LABELS[slot]}
            {item && <OwnershipTag status={item.status} />}
          </span>
          {item ? (
            <span className={styles.pieceTitle}>{item.piece.title}</span>
          ) : (
            <span className={`${styles.pieceTitle} ${styles.prompt}`}>
              {OUTFIT_SLOT_PROMPTS[slot]}
            </span>
          )}
        </span>
      </button>
      {item && (
        <span className={styles.clear}>
          <ClearSlotButton
            pieceTitle={item.piece.title}
            onClear={() => onClear(slot, item.piece.id)}
          />
        </span>
      )}
    </div>
  );
}
