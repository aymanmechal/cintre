import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { OutfitPieceThumbnail } from '../../../../entities/outfit/components/OutfitPieceThumbnail/OutfitPieceThumbnail';
import styles from './WornEntryPieces.module.css';

interface WornEntryPiecesProps {
  items: readonly WardrobeItem[];
}

export function WornEntryPieces({ items }: WornEntryPiecesProps) {
  return (
    <ul className={styles.pieces}>
      {items.map((item) => (
        <li key={item.piece.id}>
          <OutfitPieceThumbnail item={item} />
        </li>
      ))}
    </ul>
  );
}
