import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { buildColorIdeas } from '../utils/colorIdeas';
import { useIdeasList, type OutfitIdeasState } from './useIdeasList';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { PieceColor } from '../../../entities/piece/constants/colors';

export function useColorIdeas(color: PieceColor): OutfitIdeasState {
  const { items } = useWardrobe();
  const { outfits } = useOutfits();
  return useIdeasList((tastes) => buildColorIdeas(color, items, outfits, tastes));
}
