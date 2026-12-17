import type { TrashedItem } from '../../../../entities/piece/types/wardrobe';
import {
  countDaysBeforePurge,
  formatDaysBeforePurge,
} from '../../../../entities/piece/utils/trash';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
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
      <h2 className={styles.title}>{piece.title}</h2>
      <p className={styles.delay}>
        {formatDaysBeforePurge(countDaysBeforePurge(trashedItem, today))}
      </p>
      <Button variant={ButtonVariant.Soft} onClick={() => onRestore(piece.id)}>
        Restaurer
      </Button>
    </article>
  );
}
