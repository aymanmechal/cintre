import { DotsThreeIcon, ShareNetworkIcon } from '@phosphor-icons/react';
import type { Outfit } from '../../../../entities/outfit/types/outfit';
import type { WardrobeItem } from '../../../../entities/piece/types/wardrobe';
import { ShareOutfitsButton } from '../../../sharing/components/ShareOutfitsButton/ShareOutfitsButton';
import { useCanShare } from '../../../sharing/hooks/useCanShare';
import { CompareOutfitToggle } from './CompareOutfitToggle';
import { DeleteOutfitButton } from './DeleteOutfitButton';
import { OutfitImageButton } from './OutfitImageButton';
import { OutfitNotes } from './OutfitNotes';
import { OutfitOccasionField } from './OutfitOccasionField';
import styles from './OutfitCardMenu.module.css';

interface OutfitCardMenuProps {
  outfit: Outfit;
  outfitItems: readonly WardrobeItem[];
  isCompared: boolean;
  canCompare: boolean;
  onToggleCompare: () => void;
}

export function OutfitCardMenu({
  outfit,
  outfitItems,
  isCompared,
  canCompare,
  onToggleCompare,
}: OutfitCardMenuProps) {
  const canShare = useCanShare();
  const label = `Plus d’actions pour la tenue ${outfit.name}`;

  return (
    <details className={styles.menu}>
      <summary className={styles.summary} aria-label={label} title="Plus d’actions">
        <DotsThreeIcon weight="bold" aria-hidden="true" />
      </summary>
      <div className={styles.content}>
        <OutfitOccasionField outfit={outfit} />
        <OutfitNotes outfit={outfit} />
        <div className={styles.exports}>
          <OutfitImageButton outfit={outfit} outfitItems={outfitItems} />
          {canShare && (
            <ShareOutfitsButton
              entries={[{ outfit, items: outfitItems }]}
              icon={ShareNetworkIcon}
              label="Partager"
              accessibleLabel={`Partager la tenue ${outfit.name}`}
            />
          )}
        </div>
        <div className={styles.actions}>
          <CompareOutfitToggle
            outfit={outfit}
            isCompared={isCompared}
            canCompare={canCompare}
            onToggle={onToggleCompare}
          />
          <DeleteOutfitButton outfitId={outfit.id} outfitName={outfit.name} />
        </div>
      </div>
    </details>
  );
}
