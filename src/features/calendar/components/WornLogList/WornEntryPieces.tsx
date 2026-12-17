import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './WornEntryPieces.module.css';

interface WornEntryPiecesProps {
  items: readonly WardrobeItem[];
}

export function WornEntryPieces({ items }: WornEntryPiecesProps) {
  return (
    <ul className={styles.pieces}>
      {items.map(({ piece }) => (
        <li key={piece.id} className={styles.piece} title={piece.title}>
          <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
          <span className="visually-hidden">{piece.title}</span>
        </li>
      ))}
    </ul>
  );
}
