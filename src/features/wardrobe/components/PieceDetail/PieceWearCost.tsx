import type { Piece } from '../../../../entities/piece/types/piece';
import { useWearCounts } from '../../../../entities/worn-log/hooks/useWearCounts';
import {
  computeCostPerWear,
  formatWearCount,
  getWearCount,
} from '../../../../entities/worn-log/utils/wearCounts';
import { formatPrice } from '../../../../shared/utils/format';
import styles from './PieceWearCost.module.css';

interface PieceWearCostProps {
  piece: Piece;
}

export function PieceWearCost({ piece }: PieceWearCostProps) {
  const wearCount = getWearCount(useWearCounts(), piece.id);
  const costPerWear = computeCostPerWear(piece.price, wearCount);
  if (piece.price <= 0 || costPerWear === null) return null;

  return (
    <section className={styles.panel} aria-labelledby="piece-wear-cost-title">
      <h2 id="piece-wear-cost-title" className={styles.title}>
        Coût par port
      </h2>
      <div className={styles.cost}>
        <p className={styles.amount}>{formatPrice(costPerWear)}</p>
        <p className={styles.detail}>
          par port
          <br />
          {formatWearCount(wearCount)}.
        </p>
      </div>
    </section>
  );
}
