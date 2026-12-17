import type { Dispatch } from 'react';
import { toIsoDate } from '../../../shared/utils/dates';
import type { OutfitsActions } from './OutfitsContext';
import { OutfitsActionType, type OutfitsAction } from './outfitsReducer';

export function createOutfitsActions(dispatch: Dispatch<OutfitsAction>): OutfitsActions {
  return {
    createOutfit: (outfit) => dispatch({ type: OutfitsActionType.OutfitCreated, outfit }),
    updateOutfit: (outfit) => dispatch({ type: OutfitsActionType.OutfitUpdated, outfit }),
    deleteOutfit: (outfitId) =>
      dispatch({ type: OutfitsActionType.OutfitDeleted, outfitId, date: toIsoDate(new Date()) }),
    restoreOutfit: (outfitId) => dispatch({ type: OutfitsActionType.OutfitRestored, outfitId }),
    emptyOutfitTrash: () => dispatch({ type: OutfitsActionType.TrashEmptied }),
    replaceOutfits: (outfits, trash) =>
      dispatch({ type: OutfitsActionType.OutfitsReplaced, outfits, trash }),
  };
}
