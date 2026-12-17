import { PIECE_TYPE_LABELS } from '../../../../entities/piece/constants/categories';
import { formatPieceCount } from '../../../../shared/utils/format';
import { WARDROBE_SORT_ORDER_LABELS } from '../../constants/wardrobeView';
import type { WardrobeView } from '../../types/wardrobeView';
import styles from './WardrobeResultsHeading.module.css';

interface WardrobeResultsHeadingProps {
  view: WardrobeView;
  itemCount: number;
}

function formatTitle(view: WardrobeView): string {
  if (view.pieceTypes.length === 0) return 'Tout';
  return view.pieceTypes.map((pieceType) => PIECE_TYPE_LABELS[pieceType]).join(', ');
}

function formatSortOrder(view: WardrobeView): string {
  const label = WARDROBE_SORT_ORDER_LABELS[view.sortOrder];
  return label.charAt(0).toLocaleLowerCase('fr-FR') + label.slice(1);
}

export function WardrobeResultsHeading({ view, itemCount }: WardrobeResultsHeadingProps) {
  return (
    <div className={styles.heading}>
      <h2 className={styles.title}>{formatTitle(view)}</h2>
      <p className={styles.count}>
        {formatPieceCount(itemCount)} · {formatSortOrder(view)}
      </p>
    </div>
  );
}
