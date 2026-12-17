import type { ReactNode } from 'react';
import {
  PIECE_COLOR_LABELS,
  PIECE_COLOR_SWATCHES,
  type PieceColor,
} from '../../../../entities/piece/constants/colors';
import { OwnershipStatus } from '../../../../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { formatLastWorn } from '../../../../entities/piece/utils/wornDates';
import { useToday } from '../../../../shared/hooks/useToday';
import { formatPrice } from '../../../../shared/utils/format';
import { formatLinkText, formatPurchaseDate } from '../../utils/pieceDetail';
import styles from './PieceInfoList.module.css';

interface PieceInfoListProps {
  item: WardrobeItem;
}

interface InfoRow {
  label: string;
  value: ReactNode;
}

function ColorValue({ color }: { color: PieceColor }) {
  return (
    <span className={styles.color}>
      <span
        className={styles.swatch}
        style={{ background: PIECE_COLOR_SWATCHES[color] }}
        aria-hidden="true"
      />
      {PIECE_COLOR_LABELS[color]}
    </span>
  );
}

function listRows(item: WardrobeItem, today: Date): InfoRow[] {
  const { piece } = item;
  const colors = [piece.color, piece.secondaryColor].filter((color) => color !== null);
  const rows: (InfoRow | false)[] = [
    colors.length > 0 && {
      label: 'Couleur',
      value: colors.map((color) => <ColorValue key={color} color={color} />),
    },
    piece.size !== '' && { label: 'Taille', value: piece.size },
    piece.material !== '' && { label: 'Matière', value: piece.material },
    piece.price > 0 && { label: 'Prix', value: formatPrice(piece.price) },
    piece.boughtOn !== null && {
      label: 'Date d’achat',
      value: formatPurchaseDate(piece.boughtOn),
    },
    item.status === OwnershipStatus.Owned && {
      label: 'Dernier port',
      value: formatLastWorn(item.lastWornOn, today),
    },
    piece.tags.length > 0 && {
      label: 'Tags',
      value: piece.tags.map((tag) => `#${tag}`).join(' '),
    },
    piece.productUrl !== '' && {
      label: 'Lien',
      value: (
        <a href={piece.productUrl} target="_blank" rel="noreferrer">
          {formatLinkText(piece.productUrl)}
        </a>
      ),
    },
  ];
  return rows.filter((row) => row !== false);
}

export function PieceInfoList({ item }: PieceInfoListProps) {
  const rows = listRows(item, useToday());

  return (
    <section aria-labelledby="piece-infos-title">
      <h2 id="piece-infos-title" className={styles.title}>
        Infos
      </h2>
      <dl className={styles.list}>
        {rows.map((row) => (
          <div key={row.label} className={styles.row}>
            <dt className={styles.label}>{row.label}</dt>
            <dd className={styles.value}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
