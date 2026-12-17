import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { formatPrice } from '../../../../shared/utils/format';
import { sumPrices } from '../../../../entities/outfit/utils/outfits';
import styles from './MissingPiecesList.module.css';

interface MissingPiecesListProps {
  missingItems: readonly WardrobeItem[];
}

export function MissingPiecesList({ missingItems }: MissingPiecesListProps) {
  return (
    <p className={styles.missing}>
      <b className={styles.label}>À obtenir · {formatPrice(sumPrices(missingItems))}</b>
      {missingItems.map((item) => ` · ${item.piece.title}`)}
    </p>
  );
}
