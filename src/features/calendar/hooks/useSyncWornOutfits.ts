import { useEffect } from 'react';
import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import { useWornLog } from '../../../entities/worn-log/context/useWornLog';
import { isFutureDate } from '../../../entities/piece/utils/wornDates';
import { findOutfit } from '../../../entities/worn-log/utils/wornLog';
import { useToday } from '../../../shared/hooks/useToday';

export function useSyncWornOutfits(): void {
  const { entries } = useWornLog();
  const { outfits } = useOutfits();
  const { markPiecesWorn } = useWardrobe();
  const today = useToday();

  useEffect(() => {
    entries
      .filter((entry) => !isFutureDate(entry.date, today))
      .forEach((entry) => {
        const outfit = findOutfit(outfits, entry.outfitId);
        if (outfit) markPiecesWorn(outfit.pieceIds, entry.date);
      });
  }, [entries, outfits, today, markPiecesWorn]);
}
