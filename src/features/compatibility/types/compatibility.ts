import type { OutfitSlot } from '../../../entities/outfit/constants/outfits';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';

export interface CompatibilityNode {
  item: WardrobeItem;
  outfitCount: number;
  partners: WardrobeItem[];
}

export interface PartnerGroup {
  slot: OutfitSlot;
  items: WardrobeItem[];
}
