import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { buildOutfitIdeas } from '../../../entities/outfit/utils/combinations';
import { useIdeasList, type OutfitIdeasState } from './useIdeasList';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { WardrobeItem } from '../../../entities/piece/types/wardrobe';

export type { OutfitIdeasState };

export function useOutfitIdeas(anchors: readonly WardrobeItem[]): OutfitIdeasState {
  const { items } = useWardrobe();
  const { outfits } = useOutfits();
  return useIdeasList((tastes) => buildOutfitIdeas(anchors, items, outfits, tastes));
}
