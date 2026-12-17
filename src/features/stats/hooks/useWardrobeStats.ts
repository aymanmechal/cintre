import { useWearCounts } from '../../../entities/worn-log/hooks/useWearCounts';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { WardrobeStats } from '../types/stats';
import { buildWardrobeStats } from '../utils/stats';

export function useWardrobeStats(): WardrobeStats {
  const { items } = useWardrobe();
  return buildWardrobeStats(items, useWearCounts());
}
