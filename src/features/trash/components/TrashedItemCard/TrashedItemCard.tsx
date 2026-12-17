import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { TrashedItem } from '../../../../entities/piece/types/wardrobe';
import {
  countDaysBeforePurge,
  formatDaysBeforePurge,
} from '../../../../entities/piece/utils/trash';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './TrashedItemCard.module.css';

interface TrashedItemCardProps {
  trashedItem: TrashedItem;
  today: Date;
  onRestore: (pieceId: number) => void;
}

export function TrashedItemCard({ trashedItem, today, onRestore }: TrashedItemCardProps) {
  const { piece } = trashedItem.item;

  return (
    <article className={styles.card} data-piece-type={piece.pieceType}>
      <div className={styles.media}>
        <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{piece.title}</h3>
        <p className={styles.delay}>
          {formatDaysBeforePurge(countDaysBeforePurge(trashedItem, today))}
        </p>
        <Button
          className={styles.action}
          size={ButtonSize.Small}
          onClick={() => onRestore(piece.id)}
        >
          <ArrowCounterClockwiseIcon aria-hidden="true" />
          Restaurer
        </Button>
      </div>
    </article>
  );
}
