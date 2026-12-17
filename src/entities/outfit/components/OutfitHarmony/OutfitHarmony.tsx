import { Badge } from '../../../../shared/ui/Badge/Badge';
import { BadgeTone } from '../../../../shared/ui/Badge/badgeTone';
import { COLOR_HARMONY_LABELS } from '../../constants/outfits';
import type { WardrobeItem } from '../../../piece/types/wardrobe';
import { describeHarmony } from '../../utils/colorHarmony';
import styles from './OutfitHarmony.module.css';

interface OutfitHarmonyProps {
  items: readonly WardrobeItem[];
  badgeTone?: BadgeTone;
}

export function OutfitHarmony({ items, badgeTone = BadgeTone.Plain }: OutfitHarmonyProps) {
  const description = describeHarmony(items);

  if (description === null) return null;

  return (
    <div className={styles.harmony}>
      <Badge label={COLOR_HARMONY_LABELS[description.harmony]} tone={badgeTone} />
      <p className={styles.explanation}>{description.explanation}</p>
    </div>
  );
}
