import { useState } from 'react';
import { useOutfits } from '../../../entities/outfit/context/useOutfits';
import { useWardrobe } from '../../../entities/piece/context/useWardrobe';
import { useWornLog } from '../../../entities/worn-log/context/useWornLog';
import { readJsonFromStorage, tryWriteJsonToStorage } from '../../../shared/utils/storage';
import { FIRST_STEPS, FIRST_STEPS_HIDDEN, FIRST_STEPS_STORAGE_KEY } from '../constants/firstSteps';
import {
  countDoneSteps,
  getFirstStepStatuses,
  isFirstStepsHidden,
  type FirstStepStatuses,
} from '../utils/firstSteps';

export interface FirstStepsState {
  isVisible: boolean;
  statuses: FirstStepStatuses;
  doneCount: number;
  hide: () => void;
}

export function useFirstSteps(): FirstStepsState {
  const { items, trash, archive } = useWardrobe();
  const { outfits, trash: outfitTrash } = useOutfits();
  const { entries } = useWornLog();
  const [isHidden, setIsHidden] = useState(() =>
    isFirstStepsHidden(readJsonFromStorage(FIRST_STEPS_STORAGE_KEY)),
  );

  const statuses = getFirstStepStatuses({
    items,
    trash,
    archive,
    outfits,
    outfitTrash,
    wornEntries: entries,
  });
  const doneCount = countDoneSteps(statuses);

  return {
    isVisible: !isHidden && doneCount < FIRST_STEPS.length,
    statuses,
    doneCount,
    hide: () => {
      tryWriteJsonToStorage(FIRST_STEPS_STORAGE_KEY, FIRST_STEPS_HIDDEN);
      setIsHidden(true);
    },
  };
}
