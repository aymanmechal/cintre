import { formatPieceKind } from '../../../../entities/piece/utils/subtypes';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { formatBrand } from '../../../../shared/utils/format';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import { FavoriteButton } from '../FavoriteButton/FavoriteButton';
import type { WardrobeSelection } from '../../hooks/useWardrobeSelection';
import { ItemSelectBox } from './ItemSelectBox';
import { WardrobeItemColors } from './WardrobeItemColors';
import { WardrobeItemFoot } from './WardrobeItemFoot';
import { WardrobeItemTags } from './WardrobeItemTags';
import { WardrobeItemTitle } from './WardrobeItemTitle';
import styles from './WardrobeItemCard.module.css';

interface WardrobeItemCardProps {
  item: WardrobeItem;
  selection: WardrobeSelection;
}

export function WardrobeItemCard({ item, selection }: WardrobeItemCardProps) {
  const { piece } = item;

  return (
    <article className={styles.card} data-piece-type={piece.pieceType}>
      <div className={styles.media}>
        <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
        <Badge
          label={formatPieceKind(piece.pieceType, piece.subtype)}
          className={styles.typeBadge}
        />
        <div className={styles.favorite}>
          <FavoriteButton piece={piece} isSmall />
        </div>
        {selection.isSelecting && (
          <ItemSelectBox
            pieceId={piece.id}
            pieceTitle={piece.title}
            isSelected={selection.isSelected(piece.id)}
            onToggle={() => selection.toggleItem(piece.id)}
          />
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.meta}>
          <p className={styles.brand}>{formatBrand(piece.brand)}</p>
          <WardrobeItemColors piece={piece} />
        </div>
        <WardrobeItemTitle piece={piece} isLinked={!selection.isSelecting} />
        <WardrobeItemTags piece={piece} />
        <WardrobeItemFoot item={item} />
      </div>
    </article>
  );
}
