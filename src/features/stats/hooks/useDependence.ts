import { useWearCounts } from '../../../entities/worn-log/hooks/useWearCounts';
import { getWearCount } from '../../../entities/worn-log/utils/wearCounts';
import { OwnershipStatus } from '../../../entities/piece/constants/wardrobe';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import type { Dependence } from '../types/dependence';
import { buildDependence } from '../utils/dependence';

export function useDependence(): Dependence | null {
  const { items } = useWardrobe();
  const counts = useWearCounts();
  const pieceStats = items
    .filter((item) => item.status === OwnershipStatus.Owned)
    .map((item) => ({
      item,
      wearCount: getWearCount(counts, item.piece.id),
      costPerWear: null,
    }));
  return buildDependence(pieceStats);
}
