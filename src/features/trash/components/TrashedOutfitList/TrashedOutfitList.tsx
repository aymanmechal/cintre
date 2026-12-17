import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import type { TrashedOutfit } from '../../../../entities/outfit/types/outfit';
import {
  countDaysBeforePurge,
  formatDaysBeforePurge,
} from '../../../../entities/piece/utils/trash';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonSize } from '../../../../shared/ui/Button/buttonStyle';
import styles from './TrashedOutfitList.module.css';

interface TrashedOutfitListProps {
  trash: TrashedOutfit[];
  today: Date;
  onRestore: (outfitId: string) => void;
}

export function TrashedOutfitList({ trash, today, onRestore }: TrashedOutfitListProps) {
  return (
    <ul className={styles.list}>
      {trash.map((trashed) => (
        <li key={trashed.outfit.id} className={styles.row}>
          <div>
            <h3 className={styles.title}>{trashed.outfit.name}</h3>
            <p className={styles.delay}>
              {formatDaysBeforePurge(countDaysBeforePurge(trashed, today))}
            </p>
          </div>
          <Button size={ButtonSize.Small} onClick={() => onRestore(trashed.outfit.id)}>
            <ArrowCounterClockwiseIcon aria-hidden="true" />
            Restaurer
          </Button>
        </li>
      ))}
    </ul>
  );
}
