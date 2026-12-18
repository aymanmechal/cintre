import type { Outfit, TrashedOutfit } from '../../../entities/outfit/types/outfit';
import type {
  ArchivedItem,
  TrashedItem,
  WardrobeItem,
} from '../../../entities/piece/types/wardrobe';
import type { WornEntry } from '../../../entities/worn-log/types/wornLog';
import { isDemoItem, isDemoOutfit, isDemoOutfitId } from '../../demo/utils/demoData';
import {
  FIRST_STEPS_HIDDEN,
  FirstStep,
  FirstStepStatus,
  MIN_PIECES_FOR_OUTFIT,
} from '../constants/firstSteps';

export interface FirstStepsData {
  items: readonly WardrobeItem[];
  trash: readonly TrashedItem[];
  archive: readonly ArchivedItem[];
  outfits: readonly Outfit[];
  outfitTrash: readonly TrashedOutfit[];
  wornEntries: readonly WornEntry[];
}

export type FirstStepStatuses = Record<FirstStep, FirstStepStatus>;

const isRealItem = (item: WardrobeItem) => !isDemoItem(item);
const isRealOutfit = (outfit: Outfit) => !isDemoOutfit(outfit);

export function getFirstStepStatuses(data: FirstStepsData): FirstStepStatuses {
  const realItemCount = data.items.filter(isRealItem).length;
  const realOutfitCount = data.outfits.filter(isRealOutfit).length;
  const hasPiece =
    realItemCount > 0 ||
    data.trash.some(({ item }) => isRealItem(item)) ||
    data.archive.some(({ item }) => isRealItem(item));
  const hasOutfit =
    realOutfitCount > 0 || data.outfitTrash.some(({ outfit }) => isRealOutfit(outfit));
  const hasWornEntry = data.wornEntries.some(({ outfitId }) => !isDemoOutfitId(outfitId));

  return {
    [FirstStep.AddPiece]: hasPiece ? FirstStepStatus.Done : FirstStepStatus.Todo,
    [FirstStep.CreateOutfit]: hasOutfit
      ? FirstStepStatus.Done
      : realItemCount >= MIN_PIECES_FOR_OUTFIT
        ? FirstStepStatus.Todo
        : FirstStepStatus.Blocked,
    [FirstStep.LogWorn]: hasWornEntry
      ? FirstStepStatus.Done
      : realOutfitCount > 0
        ? FirstStepStatus.Todo
        : FirstStepStatus.Blocked,
  };
}

export function countDoneSteps(statuses: FirstStepStatuses): number {
  return Object.values(statuses).filter((status) => status === FirstStepStatus.Done).length;
}

/** Valeur inconnue ou absente : le bloc n'a pas été masqué. */
export function isFirstStepsHidden(storedValue: unknown): boolean {
  return storedValue === FIRST_STEPS_HIDDEN;
}
