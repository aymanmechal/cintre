import { PIECE_TYPE_LABELS } from '../../../../entities/piece/constants/categories';
import {
  PIECE_COLOR_LABELS,
  PIECE_COLOR_SWATCHES,
  type PieceColor,
} from '../../../../entities/piece/constants/colors';
import type { PieceFormValues } from '../../types/pieceForm';
import { buildPiecePreview } from '../../utils/piecePreview';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './PiecePreview.module.css';

interface PiecePreviewProps {
  values: PieceFormValues;
}

export function PiecePreview({ values }: PiecePreviewProps) {
  const preview = buildPiecePreview(values);
  const colors = [values.color, values.secondaryColor].filter(
    (color): color is PieceColor => color !== null,
  );

  return (
    <figure className={styles.card} data-piece-type={preview.pieceType}>
      <div className={styles.media}>
        <PieceImage imageUrl={preview.imageUrl} photoId={preview.photoId} />
        <Badge className={styles.badge} label={PIECE_TYPE_LABELS[preview.pieceType]} />
      </div>
      <figcaption className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.brand}>{preview.brand}</span>
          {colors.length > 0 && (
            <span className={styles.swatches}>
              {colors.map((color) => (
                <span
                  key={color}
                  className={styles.swatch}
                  style={{ background: PIECE_COLOR_SWATCHES[color] }}
                  title={PIECE_COLOR_LABELS[color]}
                />
              ))}
            </span>
          )}
        </div>
        <p className={styles.title} data-empty={!preview.hasTitle}>
          {preview.title}
        </p>
        <p className={styles.price}>{preview.price}</p>
      </figcaption>
    </figure>
  );
}
