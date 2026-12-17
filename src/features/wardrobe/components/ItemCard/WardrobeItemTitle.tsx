import { Link } from 'react-router';
import type { Piece } from '../../../../entities/piece/types/piece';
import { buildPieceUrl } from '../../../../shared/routes';
import styles from './WardrobeItemTitle.module.css';

interface WardrobeItemTitleProps {
  piece: Piece;
  isLinked: boolean;
}

export function WardrobeItemTitle({ piece, isLinked }: WardrobeItemTitleProps) {
  return (
    <h3 className={styles.title}>
      {isLinked ? <Link to={buildPieceUrl(piece.id)}>{piece.title}</Link> : piece.title}
    </h3>
  );
}
