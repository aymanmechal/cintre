import { Availability } from '../../../entities/piece/constants/wardrobe';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';
import type { Outfit } from '../../../entities/outfit/types/outfit';
import { resolveOutfitItems } from '../../../entities/outfit/utils/outfits';
import type { WornEntry } from '../../../entities/worn-log/types/wornLog';
import type { TomorrowPlan } from '../types/tomorrowPlan';
import { findOutfit, selectEntriesOfDate } from '../../../entities/worn-log/utils/wornLog';

export function buildTomorrowPlan(
  entries: readonly WornEntry[],
  outfits: readonly Outfit[],
  items: readonly WardrobeItem[],
  tomorrow: string,
): TomorrowPlan | null {
  const [entry] = selectEntriesOfDate(entries, tomorrow);
  const outfit = entry ? findOutfit(outfits, entry.outfitId) : undefined;
  if (!outfit) return null;
  const outfitItems = resolveOutfitItems(outfit, items);
  return {
    outfitName: outfit.name,
    items: outfitItems,
    unavailableItems: outfitItems.filter((item) => item.availability !== Availability.Available),
  };
}
