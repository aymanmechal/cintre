import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';

export interface TomorrowPlan {
  outfitName: string;
  items: WardrobeItem[];
  unavailableItems: WardrobeItem[];
}
