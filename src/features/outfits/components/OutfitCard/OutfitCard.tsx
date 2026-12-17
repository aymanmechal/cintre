import type { Outfit } from '../../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { OCCASION_LABELS } from '../../../../entities/outfit/constants/occasions';
import { getOutfitReadiness, selectMissingItems } from '../../../../entities/outfit/utils/outfits';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { MissingPiecesList } from './MissingPiecesList';
import { OutfitCardMenu } from './OutfitCardMenu';
import { OutfitPieceThumbnail } from '../../../../entities/outfit/components/OutfitPieceThumbnail/OutfitPieceThumbnail';
import { OutfitScoreStars } from './OutfitScoreStars';
import { ReplacePieceButton } from './ReplacePieceButton';
import { OutfitHarmony } from '../../../../entities/outfit/components/OutfitHarmony/OutfitHarmony';
import { OutfitReadinessBadge } from '../OutfitReadinessBadge/OutfitReadinessBadge';
import styles from './OutfitCard.module.css';

interface OutfitCardProps {
  outfit: Outfit;
  outfitItems: readonly WardrobeItem[];
  isCompared: boolean;
  canCompare: boolean;
  onToggleCompare: () => void;
}

export function OutfitCard({
  outfit,
  outfitItems,
  isCompared,
  canCompare,
  onToggleCompare,
}: OutfitCardProps) {
  const missingItems = selectMissingItems(outfitItems);

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <h3 className={styles.name}>{outfit.name}</h3>
        <OutfitReadinessBadge readiness={getOutfitReadiness(outfitItems)} />
      </header>
      <ul className={styles.pieces}>
        {outfitItems.map((item) => (
          <li key={item.piece.id} className={styles.piece}>
            <OutfitPieceThumbnail item={item} />
            <span className={styles.replace}>
              <ReplacePieceButton outfit={outfit} item={item} />
            </span>
          </li>
        ))}
      </ul>
      <OutfitHarmony items={outfitItems} />
      {missingItems.length > 0 && <MissingPiecesList missingItems={missingItems} />}
      <footer className={styles.footer}>
        {outfit.occasion && <Badge label={OCCASION_LABELS[outfit.occasion]} />}
        <OutfitScoreStars score={outfit.score} />
        <OutfitCardMenu
          outfit={outfit}
          outfitItems={outfitItems}
          isCompared={isCompared}
          canCompare={canCompare}
          onToggleCompare={onToggleCompare}
        />
      </footer>
    </article>
  );
}
