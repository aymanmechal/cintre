import {
  AVAILABILITY_LABELS,
  Availability,
  OwnershipStatus,
} from '../../../../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { formatLastWorn, isForgotten } from '../../../../entities/piece/utils/wornDates';
import { useToday } from '../../../../shared/hooks/useToday';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';
import { formatPrice } from '../../../../shared/utils/format';
import styles from './WardrobeItemFoot.module.css';

interface WardrobeItemFootProps {
  item: WardrobeItem;
}

function WornState({ item }: WardrobeItemFootProps) {
  const today = useToday();
  if (item.status === OwnershipStatus.Wanted)
    return <Badge label="Envie" tone={BadgeTone.Accent} />;
  if (isForgotten(item, today)) return <Badge label="À ressortir" tone={BadgeTone.Accent} />;
  return <span className={styles.worn}>{formatLastWorn(item.lastWornOn, today)}</span>;
}

export function WardrobeItemFoot({ item }: WardrobeItemFootProps) {
  const isUnavailable =
    item.status === OwnershipStatus.Owned && item.availability !== Availability.Available;

  return (
    <div className={styles.foot}>
      <span className={styles.price}>{formatPrice(item.piece.price)}</span>
      <WornState item={item} />
      {isUnavailable && <Badge label={AVAILABILITY_LABELS[item.availability]} />}
    </div>
  );
}
