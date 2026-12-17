import type { Outfit, OutfitsState, TrashedOutfit } from '../types/outfit';
import { hasSamePieces } from '../utils/outfits';

export enum OutfitsActionType {
  OutfitCreated = 'outfitCreated',
  OutfitUpdated = 'outfitUpdated',
  OutfitDeleted = 'outfitDeleted',
  OutfitRestored = 'outfitRestored',
  TrashEmptied = 'trashEmptied',
  OutfitsReplaced = 'outfitsReplaced',
}

export type OutfitsAction =
  | { type: OutfitsActionType.OutfitCreated; outfit: Outfit }
  | { type: OutfitsActionType.OutfitUpdated; outfit: Outfit }
  | { type: OutfitsActionType.OutfitDeleted; outfitId: string; date: string }
  | { type: OutfitsActionType.OutfitRestored; outfitId: string }
  | { type: OutfitsActionType.TrashEmptied }
  | { type: OutfitsActionType.OutfitsReplaced; outfits: Outfit[]; trash?: TrashedOutfit[] };

function isBlockedByDuplicate(outfits: Outfit[], updated: Outfit): boolean {
  const current = outfits.find((outfit) => outfit.id === updated.id);
  const hasChangedPieces = !current || !hasSamePieces([current], updated.pieceIds);
  return hasChangedPieces && hasSamePieces(outfits, updated.pieceIds, updated.id);
}

function moveToTrash(state: OutfitsState, outfitId: string, date: string): OutfitsState {
  const outfit = state.outfits.find((existing) => existing.id === outfitId);
  if (!outfit) return state;
  return {
    outfits: state.outfits.filter((existing) => existing !== outfit),
    trash: [{ outfit, deletedOn: date }, ...state.trash],
  };
}

function restoreFromTrash(state: OutfitsState, outfitId: string): OutfitsState {
  const trashed = state.trash.find(({ outfit }) => outfit.id === outfitId);
  if (!trashed) return state;
  return {
    outfits: [trashed.outfit, ...state.outfits.filter((outfit) => outfit.id !== outfitId)],
    trash: state.trash.filter((existing) => existing !== trashed),
  };
}

export function outfitsReducer(state: OutfitsState, action: OutfitsAction): OutfitsState {
  switch (action.type) {
    case OutfitsActionType.OutfitCreated:
      if (hasSamePieces(state.outfits, action.outfit.pieceIds)) return state;
      return { ...state, outfits: [action.outfit, ...state.outfits] };
    case OutfitsActionType.OutfitUpdated:
      if (isBlockedByDuplicate(state.outfits, action.outfit)) return state;
      return {
        ...state,
        outfits: state.outfits.map((outfit) =>
          outfit.id === action.outfit.id ? action.outfit : outfit,
        ),
      };
    case OutfitsActionType.OutfitDeleted:
      return moveToTrash(state, action.outfitId, action.date);
    case OutfitsActionType.OutfitRestored:
      return restoreFromTrash(state, action.outfitId);
    case OutfitsActionType.TrashEmptied:
      return { ...state, trash: [] };
    case OutfitsActionType.OutfitsReplaced:
      return { outfits: action.outfits, trash: action.trash ?? state.trash };
  }
}
