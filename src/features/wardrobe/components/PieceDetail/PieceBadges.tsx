import { PIECE_TYPE_LABELS } from '../../../../entities/piece/constants/categories';
import { SEASON_LABELS } from '../../../../entities/piece/constants/seasons';
import { PIECE_SUBTYPE_LABELS } from '../../../../entities/piece/constants/subtypes';
import {
  OWNERSHIP_STATUS_LABELS,
  OwnershipStatus,
} from '../../../../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';
import styles from './PieceBadges.module.css';

interface PieceBadgesProps {
  item: WardrobeItem;
}

export function PieceBadges({ item }: PieceBadgesProps) {
  const { piece } = item;
  const statusTone = item.status === OwnershipStatus.Owned ? BadgeTone.Mint : BadgeTone.Accent;

  return (
    <div className={styles.badges}>
      <Badge label={PIECE_TYPE_LABELS[piece.pieceType]} tone={BadgeTone.Accent} />
      {piece.subtype && (
        <Badge label={PIECE_SUBTYPE_LABELS[piece.subtype]} tone={BadgeTone.Accent} />
      )}
      {piece.season && <Badge label={SEASON_LABELS[piece.season]} />}
      <Badge label={OWNERSHIP_STATUS_LABELS[item.status]} tone={statusTone} />
    </div>
  );
}
