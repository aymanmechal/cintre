import { QuotesIcon } from '@phosphor-icons/react';
import { OCCASION_LABELS } from '../../../../entities/outfit/constants/occasions';
import type { Outfit } from '../../../../entities/outfit/types/outfit';
import { OutfitImageButton } from '../../../outfits/components/OutfitCard/OutfitImageButton';
import { OutfitHarmony } from '../../../../entities/outfit/components/OutfitHarmony/OutfitHarmony';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './LookbookSpread.module.css';

interface LookbookSpreadProps {
  outfit: Outfit;
  outfitItems: readonly WardrobeItem[];
}

export function LookbookSpread({ outfit, outfitItems }: LookbookSpreadProps) {
  return (
    <article className={styles.spread} aria-label={outfit.name}>
      <ul className={styles.pieces}>
        {outfitItems.map(({ piece, status }) => (
          <li key={piece.id}>
            <figure className={styles.piece} data-status={status}>
              <span className={styles.media}>
                <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
              </span>
              <figcaption className={styles.caption}>{piece.title}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className={styles.text}>
        {outfit.occasion !== null && (
          <Badge label={OCCASION_LABELS[outfit.occasion]} tone={BadgeTone.Accent} />
        )}
        <h2 className={styles.name}>{outfit.name}</h2>
        <OutfitHarmony items={outfitItems} />
        {outfit.note !== '' && (
          <blockquote className={styles.note}>
            <QuotesIcon className={styles.quote} weight="fill" aria-hidden="true" />
            <p>{outfit.note}</p>
          </blockquote>
        )}
        <div className={styles.actions}>
          <OutfitImageButton outfit={outfit} outfitItems={outfitItems} />
        </div>
      </div>
    </article>
  );
}
