import { CaretRightIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';
import { buildEditPieceUrl } from '../../../../shared/routes';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import { formatPrice } from '../../../../shared/utils/format';
import type { PieceStat } from '../../types/stats';
import { formatWearCount } from '../../../../entities/worn-log/utils/wearCounts';
import styles from './PieceRanking.module.css';

interface PieceRankingProps {
  title: string;
  emptyMessage: string;
  pieceStats: readonly PieceStat[];
}

function describeCost(stat: PieceStat): string {
  if (stat.costPerWear === null) return `${formatPrice(stat.item.piece.price)} à rentabiliser`;
  return `${formatPrice(stat.costPerWear)} par port`;
}

export function PieceRanking({ title, emptyMessage, pieceStats }: PieceRankingProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{title}</h2>
      {pieceStats.length === 0 ? (
        <p className={styles.empty}>{emptyMessage}</p>
      ) : (
        <ol className={styles.list}>
          {pieceStats.map((stat, index) => (
            <li key={stat.item.piece.id}>
              <Link className={styles.row} to={buildEditPieceUrl(stat.item.piece.id)}>
                <span className={styles.rank} aria-hidden="true">
                  {index + 1}
                </span>
                <span className={styles.thumb}>
                  <PieceImage
                    imageUrl={stat.item.piece.thumbnail}
                    photoId={stat.item.piece.photoId}
                  />
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{stat.item.piece.title}</span>
                  <span className={styles.detail}>
                    {formatWearCount(stat.wearCount)} · {describeCost(stat)}
                  </span>
                </span>
                <CaretRightIcon className={styles.caret} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
