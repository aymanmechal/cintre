import type { Outfit } from '../../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import type { WornEntry } from '../../../../entities/worn-log/types/wornLog';
import { formatFullDate } from '../../../../shared/utils/dates';
import { isFutureDate } from '../../../../entities/piece/utils/wornDates';
import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';
import { DeleteWornEntryButton } from './DeleteWornEntryButton';
import { WornEntryPieces } from './WornEntryPieces';
import styles from './WornLogEntryCard.module.css';

const DELETED_OUTFIT_NAME = 'Tenue supprimée';

interface WornLogEntryCardProps {
  entry: WornEntry;
  outfit: Outfit | undefined;
  outfitItems: readonly WardrobeItem[];
  today: Date;
}

export function WornLogEntryCard({ entry, outfit, outfitItems, today }: WornLogEntryCardProps) {
  const isPlanned = isFutureDate(entry.date, today);

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <Badge
            label={isPlanned ? 'Prévue' : 'Portée'}
            tone={isPlanned ? BadgeTone.Accent : BadgeTone.Mint}
          />
          <h4 className={styles.name}>{outfit?.name ?? DELETED_OUTFIT_NAME}</h4>
        </div>
        <DeleteWornEntryButton entryId={entry.id} dateLabel={formatFullDate(entry.date)} />
      </header>
      {outfitItems.length > 0 && <WornEntryPieces items={outfitItems} />}
    </article>
  );
}
