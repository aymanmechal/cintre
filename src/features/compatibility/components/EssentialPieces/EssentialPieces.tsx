import type { CompatibilityNode } from '../../types/compatibility';
import { formatPossibleOutfits } from '../../utils/compatibility';
import { PieceImage } from '../../../../shared/ui/PieceImage/PieceImage';
import styles from './EssentialPieces.module.css';

interface EssentialPiecesProps {
  nodes: readonly CompatibilityNode[];
  chosenNode: CompatibilityNode | null;
  onChoose: (pieceId: number) => void;
}

export function EssentialPieces({ nodes, chosenNode, onChoose }: EssentialPiecesProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Tes pièces indispensables</h2>
      <ol className={styles.list}>
        {nodes.map((node, index) => {
          const { piece } = node.item;
          return (
            <li key={piece.id}>
              <button
                type="button"
                className={styles.row}
                aria-pressed={node === chosenNode}
                onClick={() => onChoose(piece.id)}
              >
                <span className={styles.rank}>{index + 1}</span>
                <span className={styles.thumb}>
                  <PieceImage imageUrl={piece.thumbnail} photoId={piece.photoId} />
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{piece.title}</span>
                  <span className={styles.detail}>{formatPossibleOutfits(node.outfitCount)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
