import {
  OUTFIT_READINESS_LABELS,
  OutfitReadiness,
} from '../../../../entities/outfit/constants/outfits';
import { useOutfits } from '../../../../entities/outfit/context/useOutfits';
import { getOutfitReadiness, resolveOutfitItems } from '../../../../entities/outfit/utils/outfits';
import { useWardrobe } from '../../../../entities/piece/context/useWardrobe';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './PieceOutfitList.module.css';

interface PieceOutfitListProps {
  pieceId: number;
}

export function PieceOutfitList({ pieceId }: PieceOutfitListProps) {
  const { items } = useWardrobe();
  const { outfits } = useOutfits();
  const outfitsWithPiece = outfits.filter((outfit) => outfit.pieceIds.includes(pieceId));

  return (
    <section className={styles.section} aria-labelledby="piece-outfits-title">
      <h2 id="piece-outfits-title" className={styles.title}>
        Tes tenues avec cette pièce
      </h2>
      {outfitsWithPiece.length === 0 ? (
        <p className={styles.empty}>Cette pièce n’est encore dans aucune tenue.</p>
      ) : (
        <ul className={styles.rows}>
          {outfitsWithPiece.map((outfit) => {
            const outfitItems = resolveOutfitItems(outfit, items);
            const readiness = getOutfitReadiness(outfitItems);
            return (
              <li key={outfit.id} className={styles.row}>
                <span className={styles.thumbs}>
                  {outfitItems.map((item) => (
                    <span key={item.piece.id} className={styles.thumb}>
                      <PieceImage imageUrl={item.piece.thumbnail} photoId={item.piece.photoId} />
                    </span>
                  ))}
                </span>
                <span className={styles.name}>{outfit.name}</span>
                <Badge
                  label={OUTFIT_READINESS_LABELS[readiness]}
                  tone={readiness === OutfitReadiness.Ready ? BadgeTone.Mint : BadgeTone.Accent}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
