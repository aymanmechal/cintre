import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { ArchivedItem } from '../../../../entities/piece/types/wardrobe';
import { ARCHIVE_REASON_LABELS } from '../../../../entities/piece/constants/wardrobe';
import { formatCalendarDate } from '../../../../entities/piece/utils/wornDates';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './ArchivedItemCard.module.css';

interface ArchivedItemCardProps {
  archivedItem: ArchivedItem;
  today: Date;
  onUnarchive: (pieceId: number) => void;
}

export function ArchivedItemCard({ archivedItem, today, onUnarchive }: ArchivedItemCardProps) {
  const { piece } = archivedItem.item;

  return (
    <article className={styles.card} data-piece-type={piece.pieceType}>
      <div className={styles.media}>
        <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
      </div>
      <div className={styles.body}>
        <h2 className={styles.title}>{piece.title}</h2>
        <p className={styles.reason}>
          {ARCHIVE_REASON_LABELS[archivedItem.reason]} ·{' '}
          {formatCalendarDate(archivedItem.archivedOn, today)}
        </p>
        <Button
          className={styles.action}
          size={ButtonSize.Small}
          onClick={() => onUnarchive(piece.id)}
        >
          <ArrowCounterClockwiseIcon aria-hidden="true" />
          Remettre dans l’armoire
        </Button>
      </div>
    </article>
  );
}
