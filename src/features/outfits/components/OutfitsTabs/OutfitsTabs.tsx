import {
  OUTFITS_TABS,
  OUTFITS_TAB_LABELS,
  OUTFITS_TABS_LABEL,
  OutfitsTab,
} from '../../constants/outfitsTab';
import { toOutfitsPanelId, toOutfitsTabId } from '../../utils/outfitsTab';
import styles from './OutfitsTabs.module.css';

interface OutfitsTabsProps {
  activeTab: OutfitsTab;
  outfitCount: number;
  onSelect: (tab: OutfitsTab) => void;
}

export function OutfitsTabs({ activeTab, outfitCount, onSelect }: OutfitsTabsProps) {
  return (
    <div className={styles.tabs} role="tablist" aria-label={OUTFITS_TABS_LABEL}>
      {OUTFITS_TABS.map((tab) => (
        <button
          key={tab}
          id={toOutfitsTabId(tab)}
          type="button"
          role="tab"
          className={styles.tab}
          aria-selected={tab === activeTab}
          aria-controls={toOutfitsPanelId(tab)}
          onClick={() => onSelect(tab)}
        >
          {OUTFITS_TAB_LABELS[tab]}
          {tab === OutfitsTab.List && outfitCount > 0 && (
            <span className={styles.count} aria-hidden="true">
              {outfitCount}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
