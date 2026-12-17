import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { readStoredTastes } from '../../../entities/outfit/utils/tasteStorage';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { StyleProfile } from '../types/profile';
import { buildStyleProfile } from '../utils/styleProfile';

export function useStyleProfile(): StyleProfile | null {
  const { items } = useWardrobe();
  const { outfits } = useOutfits();
  return buildStyleProfile(items, outfits, readStoredTastes());
}
